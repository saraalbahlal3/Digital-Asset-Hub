import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, userBadgesTable, badgesTable } from "@workspace/db";
import { UpdateUserBody } from "@workspace/api-zod";
import { eq, sql, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const role = req.query.role as string | undefined;
  const page = (req.query.page as string) ?? "1";
  const limit = (req.query.limit as string) ?? "20";
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const conditions = role ? [eq(usersTable.role, role as "citizen" | "admin" | "verifier")] : [];

  const users = await db
    .select()
    .from(usersTable)
    .where(conditions.length > 0 ? conditions[0] : undefined)
    .orderBy(desc(usersTable.points))
    .limit(parseInt(limit))
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable)
    .where(conditions.length > 0 ? conditions[0] : undefined);

  // Build leaderboard rank for each user
  const allByPoints = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .orderBy(desc(usersTable.points));

  const rankMap = new Map(allByPoints.map((u, i) => [u.id, i + 1]));

  const sanitized = users.map(({ passwordHash, ...u }) => ({
    ...u,
    rank: rankMap.get(u.id) ?? null,
    districtName: null,
  }));

  return res.json({ users: sanitized, total: count, page: parseInt(page), limit: parseInt(limit) });
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id as string);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { passwordHash, ...safe } = user;
  return res.json({ ...safe, rank: null, districtName: null });
});

router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id as string);
  const requester = (req as any).user;
  if (requester.role !== "admin" && requester.id !== id) {
    return res.status(403).json({ error: "Forbidden" });
  }
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Validation error" });

  const { name, nameAr, language, districtId, avatarUrl } = parsed.data;
  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (nameAr !== undefined) updates.nameAr = nameAr;
  if (language !== undefined) updates.language = language;
  if (districtId !== undefined) updates.districtId = districtId;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "User not found" });
  const { passwordHash, ...safe } = updated;
  return res.json({ ...safe, rank: null, districtName: null });
});

router.get("/:id/badges", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id as string);
  const rows = await db
    .select({ userBadge: userBadgesTable, badge: badgesTable })
    .from(userBadgesTable)
    .innerJoin(badgesTable, eq(userBadgesTable.badgeId, badgesTable.id))
    .where(eq(userBadgesTable.userId, id));

  return res.json(rows.map(r => ({ badge: r.badge, earnedAt: r.userBadge.earnedAt })));
});

export default router;
