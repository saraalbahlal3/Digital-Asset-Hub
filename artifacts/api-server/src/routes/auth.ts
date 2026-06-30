import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "gr_salt_2024").digest("hex");
}

function makeToken(userId: number): string {
  return Buffer.from(`${userId}:${Date.now()}:gr_secret_2024`).toString("base64");
}

function parseToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [userId] = decoded.split(":");
    return parseInt(userId, 10);
  } catch {
    return null;
  }
}

// Simple in-memory token store (sufficient for demo)
export const tokenStore = new Map<string, number>();

router.post("/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation error", details: parsed.error.issues });
  }

  const { name, nameAr, email, password, districtId, language } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const [user] = await db.insert(usersTable).values({
    name,
    nameAr,
    email,
    passwordHash: hashPassword(password),
    districtId: districtId ?? null,
    language: (language as "en" | "ar") ?? "en",
    role: "citizen",
  }).returning();

  const token = makeToken(user.id);
  tokenStore.set(token, user.id);

  return res.status(201).json({ user: sanitizeUser(user, null), token });
});

router.post("/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation error" });
  }

  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = makeToken(user.id);
  tokenStore.set(token, user.id);

  return res.json({ user: sanitizeUser(user, null), token });
});

router.post("/logout", (req, res) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    tokenStore.delete(auth.slice(7));
  }
  return res.status(204).send();
});

router.get("/me", async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const token = auth.slice(7);
  const userId = tokenStore.get(token);
  if (!userId) {
    return res.status(401).json({ error: "Invalid token" });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    return res.status(401).json({ error: "User not found" });
  }

  return res.json(sanitizeUser(user, null));
});

export function sanitizeUser(user: typeof usersTable.$inferSelect, rank: number | null) {
  const { passwordHash, ...safe } = user;
  return { ...safe, rank };
}

export { parseToken };
export default router;
