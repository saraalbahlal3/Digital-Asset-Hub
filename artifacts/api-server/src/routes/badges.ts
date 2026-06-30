import { Router } from "express";
import { db } from "@workspace/db";
import { badgesTable } from "@workspace/db";
import { asc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const badges = await db.select().from(badgesTable).orderBy(asc(badgesTable.pointsRequired));
  return res.json(badges);
});

export default router;
