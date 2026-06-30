import { Router } from "express";
import { db } from "@workspace/db";
import { submissionsTable, usersTable, locationsTable, districtsTable, badgesTable, userBadgesTable } from "@workspace/db";
import { CreateSubmissionBody, VerdictSubmissionBody } from "@workspace/api-zod";
import { eq, and, sql, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

const POINTS_PER_TREE = 10;

async function enrichSubmission(sub: typeof submissionsTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, sub.userId)).limit(1);
  const [locRow] = await db
    .select({ loc: locationsTable, dist: districtsTable })
    .from(locationsTable)
    .leftJoin(districtsTable, eq(locationsTable.districtId, districtsTable.id))
    .where(eq(locationsTable.id, sub.locationId))
    .limit(1);
  const verifier = sub.verifierId
    ? (await db.select().from(usersTable).where(eq(usersTable.id, sub.verifierId)).limit(1))[0]
    : null;

  return {
    ...sub,
    userName: user?.name ?? "",
    userNameAr: user?.nameAr ?? "",
    locationName: locRow?.loc.name ?? "",
    locationNameAr: locRow?.loc.nameAr ?? "",
    districtId: locRow?.loc.districtId ?? 0,
    districtName: locRow?.dist?.name ?? "",
    verifierName: verifier?.name ?? null,
  };
}

router.get("/", requireAuth, async (req, res) => {
  const status = req.query.status as string | undefined;
  const userId = req.query.userId as string | undefined;
  const districtId = req.query.districtId as string | undefined;
  const page = (req.query.page as string) ?? "1";
  const limit = (req.query.limit as string) ?? "20";

  const conditions: ReturnType<typeof eq>[] = [];
  if (status) conditions.push(eq(submissionsTable.status, status as "pending" | "approved" | "rejected"));
  if (userId) conditions.push(eq(submissionsTable.userId, parseInt(userId)));

  let query = db
    .select()
    .from(submissionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(submissionsTable.createdAt))
    .limit(parseInt(limit))
    .offset((parseInt(page) - 1) * parseInt(limit));

  const subs = await query;

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(submissionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const enriched = await Promise.all(subs.map(enrichSubmission));

  return res.json({ submissions: enriched, total: count, page: parseInt(page), limit: parseInt(limit) });
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = CreateSubmissionBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Validation error" });

  const user = (req as any).user;

  const [sub] = await db.insert(submissionsTable).values({
    userId: user.id,
    locationId: parsed.data.locationId,
    photoUrl: parsed.data.photoUrl,
    notes: parsed.data.notes ?? null,
    status: "pending",
    pointsAwarded: 0,
  }).returning();

  return res.status(201).json(await enrichSubmission(sub));
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id as string);
  const [sub] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
  if (!sub) return res.status(404).json({ error: "Submission not found" });
  return res.json(await enrichSubmission(sub));
});

router.patch("/:id/verdict", requireAuth, requireRole("verifier", "admin"), async (req, res) => {
  const id = parseInt(req.params.id as string);
  const parsed = VerdictSubmissionBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Validation error" });

  const verifier = (req as any).user;
  const { status, notes } = parsed.data;

  const [existing] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
  if (!existing) return res.status(404).json({ error: "Submission not found" });

  const pointsAwarded = status === "approved" ? POINTS_PER_TREE : 0;

  const [updated] = await db
    .update(submissionsTable)
    .set({ status, notes: notes ?? null, pointsAwarded, verifierId: verifier.id, verifiedAt: new Date() })
    .where(eq(submissionsTable.id, id))
    .returning();

  // If approved, update user points and trees count and location count
  if (status === "approved" && existing.status !== "approved") {
    await db
      .update(usersTable)
      .set({
        points: sql`${usersTable.points} + ${pointsAwarded}`,
        treesPlanted: sql`${usersTable.treesPlanted} + 1`,
      })
      .where(eq(usersTable.id, existing.userId));

    await db
      .update(locationsTable)
      .set({ treesPlanted: sql`${locationsTable.treesPlanted} + 1` })
      .where(eq(locationsTable.id, existing.locationId));

    // Update district planted count
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, existing.locationId)).limit(1);
    if (loc) {
      await db
        .update(districtsTable)
        .set({ plantedTrees: sql`${districtsTable.plantedTrees} + 1` })
        .where(eq(districtsTable.id, loc.districtId));
    }

    // Award badges
    const user = await db.select().from(usersTable).where(eq(usersTable.id, existing.userId)).limit(1);
    if (user[0]) {
      const allBadges = await db.select().from(badgesTable);
      const earnedBadges = await db.select().from(userBadgesTable).where(eq(userBadgesTable.userId, existing.userId));
      const earnedIds = new Set(earnedBadges.map(b => b.badgeId));

      for (const badge of allBadges) {
        if (earnedIds.has(badge.id)) continue;
        if (user[0].points + pointsAwarded >= badge.pointsRequired && user[0].treesPlanted + 1 >= badge.treesRequired) {
          await db.insert(userBadgesTable).values({ userId: existing.userId, badgeId: badge.id });
        }
      }
    }
  }

  return res.json(await enrichSubmission(updated));
});

export default router;
