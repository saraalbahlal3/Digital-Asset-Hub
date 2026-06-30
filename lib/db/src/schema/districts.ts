import { pgTable, serial, text, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const districtsTable = pgTable("districts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  targetTrees: integer("target_trees").notNull().default(500000),
  plantedTrees: integer("planted_trees").notNull().default(0),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
});

export const insertDistrictSchema = createInsertSchema(districtsTable).omit({ id: true });
export type InsertDistrict = z.infer<typeof insertDistrictSchema>;
export type District = typeof districtsTable.$inferSelect;
