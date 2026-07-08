import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Unplug, PlugZap, Copy, Check, Star, ShoppingCart, Droplets, Zap, BookOpen, X, AlertCircle, Hammer } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* ── i18n ───────────────────────────────────────────────── */
const i18n = {
  en: {
    title: "Rewards",
    subtitle: "Redeem your points for exclusive offers from Saudi Arabia's leading brands.",
    yourPoints: "Your Points",
    allCategories: "All",
    supermarket: "Supermarkets",
    water: "Water",
    electricity: "Electricity",
    books: "Bookstores",
    redeem: "Redeem",
    redeemed: "Redeemed",
    disconnect: "Disconnect",
    reconnect: "Reconnect",
    pts: "pts",
    pointsRequired: "Points Required",
    notEnough: "Not enough points",
    copyCode: "Copy",
    copied: "Copied!",
    yourCode: "Your Code",
    codeDesc: "Present this code at checkout or enter it online.",
    close: "Close",
    disconnectedBadge: "Disconnected",
    connectedBadge: "Connected",
    alreadyRedeemed: "Already Redeemed",
    loginRequired: "Log in to redeem rewards",
  },
  ar: {
    title: "المكافآت",
    subtitle: "استبدل نقاطك بعروض حصرية من أبرز العلامات التجارية في المملكة العربية السعودية.",
    yourPoints: "نقاطك",
    allCategories: "الكل",
    supermarket: "المتاجر الكبرى",
    water: "المياه",
    electricity: "الكهرباء",
    books: "المكتبات",
    redeem: "استبدال",
    redeemed: "مستبدل",
    disconnect: "فصل",
    reconnect: "إعادة ربط",
    pts: "نقطة",
    pointsRequired: "النقاط المطلوبة",
    notEnough: "نقاط غير كافية",
    copyCode: "نسخ",
    copied: "تم النسخ!",
    yourCode: "كودك",
    codeDesc: "قدّم هذا الكود عند الدفع أو أدخله عبر الإنترنت.",
    close: "إغلاق",
    disconnectedBadge: "مفصول",
    connectedBadge: "متصل",
    alreadyRedeemed: "مستبدل مسبقاً",
    loginRequired: "سجّل دخولك لاستبدال المكافآت",
  },
};

type Category = "supermarket" | "water" | "electricity" | "books" | "hardware";

interface Partner {
  id: number;
  category: Category;
  name: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  rewardEn: string;
  rewardAr: string;
  pointsRequired: number;
  disconnected: boolean;
  redeemed: boolean;
}

interface Redemption {
  userId: number;
  partnerId: number;
  code: string;
  rewardEn: string;
  rewardAr: string;
  redeemedAt: string;
}

interface RewardsData {
  partners: Partner[];
  redemptions: Redemption[];
}

/* ── Category config ────────────────────────────────────── */
const CATEGORIES: { key: "all" | Category; icon: React.ElementType; labelEn: string; labelAr: string }[] = [
  { key: "all",         icon: Gift,         labelEn: "All",          labelAr: "الكل" },
  { key: "supermarket", icon: ShoppingCart,  labelEn: "Supermarkets", labelAr: "المتاجر الكبرى" },
  { key: "water",       icon: Droplets,      labelEn: "Water",        labelAr: "المياه" },
  { key: "electricity", icon: Zap,           labelEn: "Electricity",  labelAr: "الكهرباء" },
  { key: "books",       icon: BookOpen,      labelEn: "Bookstores",   labelAr: "المكتبات" },
  { key: "hardware",    icon: Hammer,        labelEn: "Hardware",     labelAr: "الأدوات والمنزل" },
];

const CATEGORY_COLORS: Record<Category, string> = {
  supermarket: "text-orange-500 bg-orange-50",
  water:       "text-blue-500  bg-blue-50",
  electricity: "text-yellow-500 bg-yellow-50",
  books:       "text-purple-500 bg-purple-50",
  hardware:    "text-stone-600  bg-stone-100",
};

const CATEGORY_LABELS_AR: Record<Category, string> = {
  supermarket: "المتاجر الكبرى",
  water:       "المياه",
  electricity: "الكهرباء",
  books:       "المكتبات",
  hardware:    "الأدوات والمنزل",
};

/* ── API helpers ────────────────────────────────────────── */
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") + "/api";

async function fetchRewards(token?: string): Promise<RewardsData> {
  const res = await fetch(`${BASE}/rewards`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`Failed to load rewards (${res.status})`);
  return res.json();
}

async function redeemReward(partnerId: number, token: string) {
  const res = await fetch(`${BASE}/rewards/${partnerId}/redeem`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const err = await res.json();
    throw err;
  }
  return res.json();
}

async function toggleDisconnect(partnerId: number, disconnect: boolean, token: string) {
  const res = await fetch(`${BASE}/rewards/${partnerId}/disconnect`, {
    method: disconnect ? "POST" : "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

/* ── Code modal ─────────────────────────────────────────── */
function CodeModal({
  code, rewardLabel, onClose, lang,
}: {
  code: string; rewardLabel: string; onClose: () => void; lang: "en" | "ar";
}) {
  const t = i18n[lang];
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-card border border-border rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
      >
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Gift className="w-8 h-8 text-accent" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-1">{t.yourCode}</h3>
        <p className="text-sm text-muted-foreground mb-2">{rewardLabel}</p>
        <p className="text-xs text-muted-foreground mb-6">{t.codeDesc}</p>

        <div className="bg-primary/5 border border-primary/20 rounded-xl px-6 py-4 mb-6 font-mono text-2xl font-bold text-primary tracking-widest">
          {code}
        </div>

        <div className="flex gap-3">
          <Button onClick={copy} className="flex-1 rounded-xl gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? t.copied : t.copyCode}
          </Button>
          <Button onClick={onClose} variant="outline" className="rounded-xl gap-2">
            <X className="w-4 h-4" />
            {t.close}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Main page ──────────────────────────────────────────── */
export default function Rewards() {
  const { lang, user, token } = useAuth();
  const t = i18n[lang];
  const qc = useQueryClient();

  const [activeCategory, setActiveCategory] = useState<"all" | Category>("all");
  const [modalCode, setModalCode] = useState<{ code: string; label: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["rewards", token],
    queryFn: () => fetchRewards(token ?? undefined),
    refetchOnWindowFocus: false,
  });

  const redeemMut = useMutation({
    mutationFn: ({ partnerId }: { partnerId: number }) => redeemReward(partnerId, token!),
    onSuccess: (result, { partnerId }) => {
      qc.invalidateQueries({ queryKey: ["rewards"] });
      qc.invalidateQueries({ queryKey: ["me"] });
      const partner = data?.partners.find(p => p.id === partnerId);
      const label = lang === "ar" ? (partner?.rewardAr ?? "") : (partner?.rewardEn ?? "");
      setModalCode({ code: result.code, label });
    },
    onError: (err: any) => {
      const msg = err?.error === "Insufficient points"
        ? (lang === "ar" ? "نقاطك غير كافية لاستبدال هذه المكافأة." : "You don't have enough points for this reward.")
        : (lang === "ar" ? "حدث خطأ. يرجى المحاولة مرة أخرى." : "Something went wrong. Please try again.");
      setErrorMsg(msg);
    },
  });

  const disconnectMut = useMutation({
    mutationFn: ({ partnerId, disconnect }: { partnerId: number; disconnect: boolean }) =>
      toggleDisconnect(partnerId, disconnect, token!),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rewards"] }),
    onError: () => setErrorMsg(lang === "ar" ? "تعذّر تحديث الإعداد." : "Could not update setting. Please try again."),
  });

  const partners: Partner[] = data?.partners ?? [];
  const visible = activeCategory === "all"
    ? partners
    : partners.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* ── Hero ── */}
      <div className="bg-primary pt-28 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
        <div className="container mx-auto max-w-6xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto text-center">
            <Gift className="w-16 h-16 text-accent mx-auto mb-6 drop-shadow-lg" />
            <h1 className="font-display text-5xl font-bold text-white mb-4">{t.title}</h1>
            <p className="text-xl text-white/80 font-light mb-8">{t.subtitle}</p>

            {user && (
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-6 py-3">
                <Star className="w-5 h-5 text-accent" />
                <span className="text-white/80 text-sm">{t.yourPoints}</span>
                <span className="text-white font-bold text-2xl">{user.points?.toLocaleString()}</span>
                <span className="text-white/60 text-sm">{t.pts}</span>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-6xl -mt-12 relative z-20">
        {/* ── Error banner ── */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex items-center gap-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-2xl px-5 py-3"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium flex-grow">{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="ml-2 hover:opacity-70"><X className="w-4 h-4" /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Category filters ── */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border",
                  active
                    ? "bg-primary text-white border-primary shadow-md"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                {lang === "ar" ? cat.labelAr : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* ── Partner grid ── */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 rounded-3xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {visible.map((partner, idx) => {
                const earned = (user?.points ?? 0) >= partner.pointsRequired;
                const isDisconnected = partner.disconnected;
                const isRedeemed = partner.redeemed;
                const catColor = CATEGORY_COLORS[partner.category];

                return (
                  <motion.div
                    key={partner.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                  >
                    <Card className={cn(
                      "rounded-3xl border-none shadow-md h-full flex flex-col overflow-hidden transition-all duration-300",
                      isDisconnected ? "opacity-60 grayscale" : "hover:-translate-y-1 hover:shadow-xl",
                    )}>
                      <CardContent className="p-6 flex flex-col h-full gap-4">
                        {/* Header row */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className={cn("inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full mb-2", catColor)}>
                              {partner.category === "supermarket" && <ShoppingCart className="w-3 h-3" />}
                              {partner.category === "water"       && <Droplets className="w-3 h-3" />}
                              {partner.category === "electricity" && <Zap className="w-3 h-3" />}
                              {partner.category === "books"       && <BookOpen className="w-3 h-3" />}
                              {lang === "ar"
                                ? CATEGORY_LABELS_AR[partner.category]
                                : partner.category.charAt(0).toUpperCase() + partner.category.slice(1)}
                            </div>
                            <h3 className="font-bold text-xl text-foreground leading-tight">
                              {lang === "ar" ? partner.nameAr : partner.name}
                            </h3>
                          </div>
                          <div className={cn(
                            "text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-1",
                            isDisconnected ? "bg-destructive/10 text-destructive" : "bg-green-100 text-green-700"
                          )}>
                            {isDisconnected ? t.disconnectedBadge : t.connectedBadge}
                          </div>
                        </div>

                        {/* Reward desc */}
                        <p className="text-sm text-muted-foreground flex-grow leading-relaxed">
                          {lang === "ar" ? partner.descriptionAr : partner.descriptionEn}
                        </p>

                        {/* Reward label */}
                        <div className="bg-accent/10 border border-accent/20 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-accent">
                            {lang === "ar" ? partner.rewardAr : partner.rewardEn}
                          </span>
                          <div className="flex items-center gap-1 text-muted-foreground text-sm flex-shrink-0">
                            <Star className="w-3.5 h-3.5 text-accent" />
                            <span className="font-bold text-foreground">{partner.pointsRequired.toLocaleString()}</span>
                            <span>{t.pts}</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2 pt-1">
                          {/* Redeem */}
                          {!user ? (
                            <Button disabled variant="outline" className="flex-1 rounded-xl text-xs">
                              {t.loginRequired}
                            </Button>
                          ) : isRedeemed ? (
                            <Button
                              variant="outline"
                              className="flex-1 rounded-xl gap-2 text-accent border-accent/30"
                              onClick={() => {
                                const r = data?.redemptions?.find(r => r.partnerId === partner.id);
                                if (r) {
                                  const label = lang === "ar" ? partner.rewardAr : partner.rewardEn;
                                  setModalCode({ code: r.code, label });
                                }
                              }}
                            >
                              <Check className="w-4 h-4" />
                              {t.redeemed}
                            </Button>
                          ) : (
                            <Button
                              className={cn(
                                "flex-1 rounded-xl gap-2 transition-all",
                                earned
                                  ? "bg-accent text-accent-foreground hover:bg-accent/90"
                                  : "bg-muted text-muted-foreground cursor-not-allowed"
                              )}
                              disabled={!earned || isDisconnected || redeemMut.isPending}
                              onClick={() => redeemMut.mutate({ partnerId: partner.id })}
                            >
                              <Gift className="w-4 h-4" />
                              {earned ? t.redeem : t.notEnough}
                            </Button>
                          )}

                          {/* Disconnect / reconnect */}
                          {user && (
                            <Button
                              variant="outline"
                              size="icon"
                              className={cn(
                                "rounded-xl flex-shrink-0 transition-all",
                                isDisconnected
                                  ? "border-green-400 text-green-600 hover:bg-green-50"
                                  : "border-border text-muted-foreground hover:border-destructive hover:text-destructive"
                              )}
                              title={isDisconnected ? t.reconnect : t.disconnect}
                              onClick={() =>
                                disconnectMut.mutate({ partnerId: partner.id, disconnect: !isDisconnected })
                              }
                            >
                              {isDisconnected ? <PlugZap className="w-4 h-4" /> : <Unplug className="w-4 h-4" />}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ── Code modal ── */}
      <AnimatePresence>
        {modalCode && (
          <CodeModal
            code={modalCode.code}
            rewardLabel={modalCode.label}
            onClose={() => setModalCode(null)}
            lang={lang}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
