import { Router } from "express";
import { db } from "@workspace/db";
import { districtsTable, locationsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const districts = await db.select().from(districtsTable).orderBy(districtsTable.name);

  // Get active location count per district
  const locationCounts = await db
    .select({
      districtId: locationsTable.districtId,
      count: sql<number>`count(*)::int`,
    })
    .from(locationsTable)
    .where(eq(locationsTable.isActive, true))
    .groupBy(locationsTable.districtId);

  const lcMap = new Map(locationCounts.map(l => [l.districtId, l.count]));

  return res.json(districts.map(d => ({
    ...d,
    activeLocations: lcMap.get(d.id) ?? 0,
    progressPercent: d.targetTrees > 0 ? Math.min(100, (d.plantedTrees / d.targetTrees) * 100) : 0,
  })));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [district] = await db.select().from(districtsTable).where(eq(districtsTable.id, id)).limit(1);
  if (!district) return res.status(404).json({ error: "District not found" });

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(locationsTable)
    .where(eq(locationsTable.districtId, id));

  return res.json({
    ...district,
    activeLocations: count,
    progressPercent: district.targetTrees > 0 ? Math.min(100, (district.plantedTrees / district.targetTrees) * 100) : 0,
  });
});

export default router;
