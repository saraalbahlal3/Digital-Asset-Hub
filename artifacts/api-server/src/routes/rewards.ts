import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { and, eq, gte, sql } from "drizzle-orm";

const router = Router();

/* ── Partner catalogue (hardcoded for demo) ───────────────── */
export const PARTNERS = [
  // Supermarkets
  {
    id: 1, category: "supermarket",
    name: "Panda", nameAr: "بنده",
    descriptionEn: "50 SAR discount on your next grocery purchase at any Panda branch.",
    descriptionAr: "خصم 50 ريالاً على مشترياتك التالية في أي فرع من فروع بنده.",
    rewardEn: "50 SAR Grocery Voucher", rewardAr: "قسيمة بقالة بقيمة 50 ريالاً",
    pointsRequired: 300, code: "PANDA",
  },
  {
    id: 2, category: "supermarket",
    name: "Carrefour", nameAr: "كارفور",
    descriptionEn: "75 SAR off your next Carrefour shop, in-store or online.",
    descriptionAr: "خصم 75 ريالاً على تسوقك التالي في كارفور، داخل المتجر أو عبر الإنترنت.",
    rewardEn: "75 SAR Shopping Voucher", rewardAr: "قسيمة تسوق بقيمة 75 ريالاً",
    pointsRequired: 450, code: "CRF",
  },
  {
    id: 3, category: "supermarket",
    name: "Tamimi Markets", nameAr: "أسواق التميمي",
    descriptionEn: "Free delivery on your next Tamimi online order.",
    descriptionAr: "توصيل مجاني على طلبك التالي عبر أسواق التميمي الإلكترونية.",
    rewardEn: "Free Delivery Code", rewardAr: "كود توصيل مجاني",
    pointsRequired: 150, code: "TMM",
  },
  {
    id: 4, category: "supermarket",
    name: "Danube", nameAr: "الدانوب",
    descriptionEn: "100 SAR off any purchase over 300 SAR at Danube.",
    descriptionAr: "خصم 100 ريال على أي مشتريات تتجاوز 300 ريال في الدانوب.",
    rewardEn: "100 SAR Discount Code", rewardAr: "كود خصم بقيمة 100 ريال",
    pointsRequired: 600, code: "DNB",
  },
  // Water
  {
    id: 5, category: "water",
    name: "Nestle Pure Life", nameAr: "نستله المياه",
    descriptionEn: "One free 5-litre Nestle Pure Life water bottle delivered to your home.",
    descriptionAr: "زجاجة ماء نستله المياه 5 لترات مجاناً توصل إلى منزلك.",
    rewardEn: "Free 5L Water Bottle", rewardAr: "زجاجة ماء 5 لترات مجاناً",
    pointsRequired: 100, code: "NESTL",
  },
  {
    id: 6, category: "water",
    name: "Berain Water", nameAr: "مياه بيرين",
    descriptionEn: "One free 200ml Berain water crate (24 bottles).",
    descriptionAr: "علبة مياه بيرين 200 مل مجاناً (24 زجاجة).",
    rewardEn: "Free Crate (24 × 200ml)", rewardAr: "كرتون مياه مجاني (24 زجاجة)",
    pointsRequired: 200, code: "BRN",
  },
  // Electricity
  {
    id: 7, category: "electricity",
    name: "Saudi Electricity Co.", nameAr: "شركة الكهرباء السعودية",
    descriptionEn: "50 SAR credit applied directly to your next SEC electricity bill.",
    descriptionAr: "رصيد 50 ريالاً يُضاف مباشرةً إلى فاتورتك الكهربائية القادمة لدى الشركة السعودية للكهرباء.",
    rewardEn: "50 SAR Bill Credit", rewardAr: "رصيد فاتورة 50 ريالاً",
    pointsRequired: 400, code: "SEC",
  },
  // Bookstores
  {
    id: 8, category: "books",
    name: "Jarir Bookstore", nameAr: "مكتبة جرير",
    descriptionEn: "30 SAR off any book or stationery purchase at Jarir.",
    descriptionAr: "خصم 30 ريالاً على أي كتاب أو أدوات مكتبية في مكتبة جرير.",
    rewardEn: "30 SAR Bookstore Voucher", rewardAr: "قسيمة مكتبة بقيمة 30 ريالاً",
    pointsRequired: 200, code: "JRR",
  },
  {
    id: 9, category: "books",
    name: "Extra Stores", nameAr: "إكسترا",
    descriptionEn: "100 SAR off electronics or stationery at Extra.",
    descriptionAr: "خصم 100 ريالاً على الإلكترونيات أو الأدوات المكتبية في إكسترا.",
    rewardEn: "100 SAR Electronics Voucher", rewardAr: "قسيمة إلكترونيات بقيمة 100 ريالاً",
    pointsRequired: 650, code: "XTRA",
  },
  // Water utility
  {
    id: 10, category: "water",
    name: "National Water Company", nameAr: "المياه الوطنية",
    descriptionEn: "75 SAR credit applied directly to your next NWC water bill.",
    descriptionAr: "رصيد 75 ريالاً يُضاف مباشرةً إلى فاتورة المياه الوطنية القادمة.",
    rewardEn: "75 SAR Bill Credit", rewardAr: "رصيد فاتورة 75 ريالاً",
    pointsRequired: 350, code: "NWC",
  },
  // Entertainment / retail
  {
    id: 12, category: "books",
    name: "Virgin Megastore", nameAr: "فيرجن ميغاستور",
    descriptionEn: "150 SAR off entertainment, music, tech accessories, or books at Virgin Megastore.",
    descriptionAr: "خصم 150 ريالاً على الترفيه والموسيقى والإكسسوارات التقنية أو الكتب في فيرجن ميغاستور.",
    rewardEn: "150 SAR Virgin Megastore Voucher", rewardAr: "قسيمة فيرجن ميغاستور بقيمة 150 ريالاً",
    pointsRequired: 800, code: "VGN",
  },
  // Hardware / home improvement
  {
    id: 11, category: "hardware",
    name: "SACO", nameAr: "ساكو",
    descriptionEn: "100 SAR off any purchase at SACO — tools, outdoor, garden, or home improvement.",
    descriptionAr: "خصم 100 ريالاً على أي مشتريات في ساكو — أدوات، خارجية، حديقة، أو تحسين المنزل.",
    rewardEn: "100 SAR SACO Voucher", rewardAr: "قسيمة ساكو بقيمة 100 ريالاً",
    pointsRequired: 500, code: "SACO",
  },
];

/* ── In-memory state (demo) ─────────────────────────────────
 *  Resets when the API server restarts — acceptable for demo.
 */
const disconnected = new Map<number, Set<number>>(); // userId → Set<partnerId>
const redemptions  = new Map<string, { userId: number; partnerId: number; code: string; partnerName: string; rewardEn: string; rewardAr: string; redeemedAt: string }>();

function genCode(partnerCode: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `GR-${partnerCode}-${rand}`;
}

/* GET /api/rewards — public list + per-user status if authed */
router.get("/", async (req, res) => {
  const auth  = req.headers.authorization;
  let userId: number | null = null;
  if (auth?.startsWith("Bearer ")) {
    const { tokenStore } = await import("./auth.js");
    const uid = tokenStore.get(auth.slice(7));
    if (uid) userId = uid;
  }

  const userDisconnected = userId ? (disconnected.get(userId) ?? new Set()) : new Set();
  const userRedemptions  = userId
    ? [...redemptions.values()].filter(r => r.userId === userId)
    : [];

  return res.json({
    partners: PARTNERS.map(p => ({
      ...p,
      disconnected: userDisconnected.has(p.id),
      redeemed: userRedemptions.some(r => r.partnerId === p.id),
    })),
    redemptions: userRedemptions,
  });
});

/* POST /api/rewards/:partnerId/redeem — spend points, get code */
router.post("/:partnerId/redeem", requireAuth, async (req, res) => {
  const raw       = req.params.partnerId;
  const partnerId = parseInt(raw, 10);
  if (isNaN(partnerId)) return res.status(400).json({ error: "Invalid partner id" });

  const partner = PARTNERS.find(p => p.id === partnerId);
  if (!partner) return res.status(404).json({ error: "Partner not found" });

  const user = (req as any).user;

  // Already redeemed?
  const key      = `${user.id}:${partnerId}`;
  const existing = redemptions.get(key);
  if (existing) return res.status(409).json({ error: "Already redeemed", code: existing.code });

  // Atomically deduct only if the user still has enough points.
  // If the WHERE clause doesn't match (concurrent drain / race), rowCount = 0.
  const updated = await db.update(usersTable)
    .set({ points: sql`${usersTable.points} - ${partner.pointsRequired}` })
    .where(and(eq(usersTable.id, user.id), gte(usersTable.points, partner.pointsRequired)))
    .returning({ id: usersTable.id });

  if (updated.length === 0) {
    return res.status(402).json({ error: "Insufficient points", required: partner.pointsRequired });
  }

  const code = genCode(partner.code);
  redemptions.set(key, {
    userId: user.id,
    partnerId,
    code,
    partnerName: partner.name,
    rewardEn: partner.rewardEn,
    rewardAr: partner.rewardAr,
    redeemedAt: new Date().toISOString(),
  });

  return res.json({ code, pointsDeducted: partner.pointsRequired, reward: partner.rewardEn });
});

/* POST /api/rewards/:partnerId/disconnect — opt out */
router.post("/:partnerId/disconnect", requireAuth, (req, res) => {
  const partnerId = parseInt(req.params.partnerId, 10);
  if (isNaN(partnerId)) return res.status(400).json({ error: "Invalid partner id" });
  const user = (req as any).user;
  if (!disconnected.has(user.id)) disconnected.set(user.id, new Set());
  disconnected.get(user.id)!.add(partnerId);
  return res.json({ disconnected: true });
});

/* DELETE /api/rewards/:partnerId/disconnect — reconnect */
router.delete("/:partnerId/disconnect", requireAuth, (req, res) => {
  const partnerId = parseInt(req.params.partnerId, 10);
  if (isNaN(partnerId)) return res.status(400).json({ error: "Invalid partner id" });
  const user = (req as any).user;
  disconnected.get(user.id)?.delete(partnerId);
  return res.json({ disconnected: false });
});

export default router;
