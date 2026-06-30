import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, submissionsTable, districtsTable, locationsTable } from "@workspace/db";
import { eq, sql, gte, and } from "drizzle-orm";

const router = Router();

const TARGET_TREES = 10_000_000;
const CO2_KG_PER_TREE_PER_YEAR = 21.77; // kg CO2 per tree per year (average urban tree)

router.get("/summary", async (req, res) => {
  const [userStats] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(usersTable)
    .where(eq(usersTable.role, "citizen"));

  const [subStats] = await db
    .select({
      pending: sql<number>`sum(case when status = 'pending' then 1 else 0 end)::int`,
      approved: sql<number>`sum(case when status = 'approved' then 1 else 0 end)::int`,
    })
    .from(submissionsTable);

  const [distStats] = await db
    .select({
      totalTrees: sql<number>`sum(planted_trees)::int`,
      active: sql<number>`count(*)::int`,
    })
    .from(districtsTable);

  const totalTrees = distStats.totalTrees ?? 0;

  // Trees this month
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [monthStats] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(submissionsTable)
    .where(and(eq(submissionsTable.status, "approved"), gte(submissionsTable.createdAt, monthStart)));

  // Trees this quarter
  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3);
  const quarterStart = new Date(now.getFullYear(), quarter * 3, 1);

  const [quarterStats] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(submissionsTable)
    .where(and(eq(submissionsTable.status, "approved"), gte(submissionsTable.createdAt, quarterStart)));

  return res.json({
    totalTrees,
    targetTrees: TARGET_TREES,
    totalCitizens: userStats.total,
    pendingSubmissions: subStats.pending ?? 0,
    approvedSubmissions: subStats.approved ?? 0,
    co2AbsorbedTons: (totalTrees * CO2_KG_PER_TREE_PER_YEAR) / 1000,
    districtsActive: distStats.active ?? 0,
    progressPercent: Math.min(100, (totalTrees / TARGET_TREES) * 100),
    treesThisMonth: monthStats.count ?? 0,
    treesThisQuarter: quarterStats.count ?? 0,
  });
});

router.get("/quarterly", async (req, res) => {
  const { year } = req.query as Record<string, string>;
  const targetYear = year ? parseInt(year) : new Date().getFullYear();

  const quarters = [1, 2, 3, 4].map(async (q) => {
    const start = new Date(targetYear, (q - 1) * 3, 1);
    const end = new Date(targetYear, q * 3, 1);

    const [stats] = await db
      .select({
        approved: sql<number>`sum(case when status = 'approved' then 1 else 0 end)::int`,
        total: sql<number>`count(distinct user_id)::int`,
      })
      .from(submissionsTable)
      .where(and(gte(submissionsTable.createdAt, start), sql`created_at < ${end}`));

    return {
      year: targetYear,
      quarter: q,
      treesPlanted: stats.approved ?? 0,
      citizensParticipated: stats.total ?? 0,
      submissionsApproved: stats.approved ?? 0,
      co2AbsorbedTons: ((stats.approved ?? 0) * CO2_KG_PER_TREE_PER_YEAR) / 1000,
    };
  });

  return res.json(await Promise.all(quarters));
});

router.get("/districts", async (req, res) => {
  const districts = await db.select().from(districtsTable).orderBy(districtsTable.name);

  const result = await Promise.all(districts.map(async (d) => {
    const [{ citizens }] = await db
      .select({ citizens: sql<number>`count(distinct user_id)::int` })
      .from(submissionsTable)
      .where(
        sql`location_id IN (SELECT id FROM locations WHERE district_id = ${d.id})`
      );

    const [topUser] = await db
      .select({ name: usersTable.name })
      .from(usersTable)
      .where(eq(usersTable.districtId, d.id))
      .orderBy(sql`trees_planted desc`)
      .limit(1);

    return {
      districtId: d.id,
      districtName: d.name,
      districtNameAr: d.nameAr,
      treesPlanted: d.plantedTrees,
      targetTrees: d.targetTrees,
      progressPercent: d.targetTrees > 0 ? Math.min(100, (d.plantedTrees / d.targetTrees) * 100) : 0,
      activeCitizens: citizens ?? 0,
      topContributor: topUser?.name ?? null,
    };
  }));

  return res.json(result);
});

export default router;
