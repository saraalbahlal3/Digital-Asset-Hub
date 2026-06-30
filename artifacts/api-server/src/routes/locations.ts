import { Router } from "express";
import { db } from "@workspace/db";
import { locationsTable, districtsTable } from "@workspace/db";
import { CreateLocationBody } from "@workspace/api-zod";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  const { districtId, available } = req.query as Record<string, string>;

  const conditions = [];
  if (districtId) conditions.push(eq(locationsTable.districtId, parseInt(districtId)));
  if (available === "true") conditions.push(eq(locationsTable.isActive, true));

  const locations = await db
    .select({ loc: locationsTable, dist: districtsTable })
    .from(locationsTable)
    .leftJoin(districtsTable, eq(locationsTable.districtId, districtsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(locationsTable.name);

  return res.json(locations.map(({ loc, dist }) => ({
    ...loc,
    districtName: dist?.name ?? "",
    districtNameAr: dist?.nameAr ?? "",
  })));
});

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = CreateLocationBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Validation error" });

  const [location] = await db.insert(locationsTable).values(parsed.data).returning();
  const [dist] = await db.select().from(districtsTable).where(eq(districtsTable.id, location.districtId)).limit(1);

  return res.status(201).json({
    ...location,
    districtName: dist?.name ?? "",
    districtNameAr: dist?.nameAr ?? "",
  });
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({ loc: locationsTable, dist: districtsTable })
    .from(locationsTable)
    .leftJoin(districtsTable, eq(locationsTable.districtId, districtsTable.id))
    .where(eq(locationsTable.id, id))
    .limit(1);

  if (!row) return res.status(404).json({ error: "Location not found" });

  return res.json({
    ...row.loc,
    districtName: row.dist?.name ?? "",
    districtNameAr: row.dist?.nameAr ?? "",
  });
});

export default router;
