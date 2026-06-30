import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, districtsTable, userBadgesTable } from "@workspace/db";
import { eq, desc, sql, inArray } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const { districtId, period, limit = "50" } = req.query as Record<string, string>;

  const conditions = [];
  if (districtId) conditions.push(eq(usersTable.districtId, parseInt(districtId)));

  const users = await db
    .select()
    .from(usersTable)
    .where(conditions.length > 0 ? conditions[0] : eq(usersTable.role, "citizen"))
    .orderBy(desc(usersTable.points))
    .limit(parseInt(limit));

  const districtIds = [...new Set(users.map(u => u.districtId).filter(Boolean))] as number[];
  const districts = districtIds.length > 0
    ? await db.select().from(districtsTable).where(inArray(districtsTable.id, districtIds))
    : [];
  const distMap = new Map(districts.map(d => [d.id, d]));

  const badgeCounts = await db
    .select({ userId: userBadgesTable.userId, count: sql<number>`count(*)::int` })
    .from(userBadgesTable)
    .groupBy(userBadgesTable.userId);
  const badgeMap = new Map(badgeCounts.map(b => [b.userId, b.count]));

  return res.json(users.map((u, i) => {
    const dist = u.districtId ? distMap.get(u.districtId) : null;
    return {
      rank: i + 1,
      userId: u.id,
      name: u.name,
      nameAr: u.nameAr,
      points: u.points,
      treesPlanted: u.treesPlanted,
      districtName: dist?.name ?? "",
      districtNameAr: dist?.nameAr ?? "",
      avatarUrl: u.avatarUrl ?? null,
      badgeCount: badgeMap.get(u.id) ?? 0,
    };
  }));
});

export default router;
