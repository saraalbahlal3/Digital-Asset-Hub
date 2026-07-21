import { useAuth } from "@/contexts/AuthContext";
import { useListSubmissions, useGetUserBadges } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trees, Plus, Medal, Star, Clock, CheckCircle, XCircle, ArrowRight, Crown } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const i18n = {
  en: {
    welcome: "Welcome",
    points: "Points Earned",
    treesPlanted: "Trees Planted",
    rank: "City Rank",
    submitNew: "Plant a Tree",
    recentSubs: "Recent Submissions",
    badges: "Your Accolades",
    statusPending: "Pending",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    noSubs: "No trees submitted yet. Begin your journey today.",
    noBadges: "No badges earned yet. Plant more trees to unlock.",
    viewAll: "View All",
    pointsToNext: "100 pts minimum to rank",
  },
  ar: {
    welcome: "مرحباً",
    points: "النقاط المكتسبة",
    treesPlanted: "الأشجار المزروعة",
    rank: "المركز في المدينة",
    submitNew: "ازرع شجرة",
    recentSubs: "الطلبات الأخيرة",
    badges: "أوسمتك",
    statusPending: "قيد المراجعة",
    statusApproved: "مقبول",
    statusRejected: "مرفوض",
    noSubs: "لم تقم بتسجيل أي أشجار بعد. ابدأ رحلتك اليوم.",
    noBadges: "لم تحصل على أوسمة بعد. ازرع المزيد لفتحها.",
    viewAll: "عرض الكل",
    pointsToNext: "100 نقطة كحد أدنى للظهور",
  }
};

export default function Dashboard() {
  const { user, lang } = useAuth();
  const t = i18n[lang];

  const { data: submissionsData } = useListSubmissions({ userId: user?.id, limit: 5 });
  const { data: badges } = useGetUserBadges(user?.id || 0, {
    query: { enabled: !!user?.id }
  });

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-rose-500" />;
      default: return <Clock className="w-5 h-5 text-amber-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'approved': return t.statusApproved;
      case 'rejected': return t.statusRejected;
      default: return t.statusPending;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-12 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-6xl relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6"
          >
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-2">
                {t.welcome}, {lang === 'ar' ? user?.nameAr || user?.name : user?.name}.
              </h1>
              {user?.districtName && (
                <p className="text-white/80 text-lg">{lang === 'ar' ? user.districtName : user.districtName}</p>
              )}
            </div>
            <Link href="/submit">
              <Button size="lg" className="rounded-full shadow-gold hover:shadow-lg bg-accent text-accent-foreground hover:bg-accent/90 px-8 h-14 text-lg group">
                <Plus className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0 transition-transform group-hover:rotate-90" />
                {t.submitNew}
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-6xl -mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="rounded-3xl border-none shadow-lg overflow-hidden relative bg-card h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8" />
              <CardContent className="p-8 relative flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Trees className="w-7 h-7" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-5xl font-bold leading-tight">{user?.treesPlanted || 0}</h2>
                  <p className="text-muted-foreground font-medium uppercase tracking-wider text-sm leading-snug">{t.treesPlanted}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="rounded-3xl border-none shadow-lg overflow-hidden relative bg-card h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-bl-full -mr-8 -mt-8" />
              <CardContent className="p-8 relative flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                    <Star className="w-7 h-7" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-5xl font-bold leading-tight">{user?.points || 0}</h2>
                  <p className="text-muted-foreground font-medium uppercase tracking-wider text-sm leading-snug">{t.points}</p>
                  {user && user.points < 100 && (
                    <p className="text-xs text-muted-foreground/60 leading-snug">{t.pointsToNext}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="rounded-3xl border-none shadow-lg overflow-hidden relative bg-primary text-primary-foreground h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full -mr-8 -mt-8" />
              <CardContent className="p-8 relative flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                    <Crown className="w-7 h-7" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-5xl font-bold leading-tight">
                    {user?.rank ? `#${user.rank}` : '-'}
                  </h2>
                  <p className="text-white/70 font-medium uppercase tracking-wider text-sm leading-snug">{t.rank}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2 space-y-6">
            <h2 className="font-display text-2xl font-bold px-2">{t.recentSubs}</h2>
            <Card className="rounded-3xl border-none shadow-sm bg-card">
              <CardContent className="p-2">
                {submissionsData?.submissions.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground px-4">
                    <Trees className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-lg">{t.noSubs}</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {submissionsData?.submissions.map(sub => (
                      <div key={sub.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 hover:bg-muted/30 transition-colors rounded-2xl">
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-muted border border-border shadow-sm">
                          {sub.photoUrl ? (
                             <img src={sub.photoUrl} alt="Tree" className="w-full h-full object-cover" />
                          ) : (
                             <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40"><Trees className="w-8 h-8"/></div>
                          )}
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-semibold text-lg">
                            {lang === 'ar' ? sub.locationNameAr || sub.locationName : sub.locationName}
                          </h4>
                          <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                            <span>{formatDistanceToNow(new Date(sub.createdAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true })}</span>
                            <span>•</span>
                            <span>{lang === 'ar' ? sub.districtName : sub.districtName}</span>
                          </div>
                        </div>
                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 mt-2 sm:mt-0">
                          <div className="flex items-center gap-1.5 font-medium bg-background px-3 py-1 rounded-full border border-border text-sm">
                            {getStatusIcon(sub.status)}
                            <span className="capitalize">{getStatusText(sub.status)}</span>
                          </div>
                          {sub.status === 'approved' && (
                            <span className="text-accent font-bold text-sm bg-accent/10 px-3 py-1 rounded-full">+{sub.pointsAwarded} pts</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="font-display text-2xl font-bold">{t.badges}</h2>
              <Link href="/badges" className="text-sm font-semibold text-primary hover:text-accent transition-colors flex items-center">
                {t.viewAll} <ArrowRight className="w-3 h-3 ml-1 rtl:rotate-180 rtl:ml-0 rtl:mr-1" />
              </Link>
            </div>
            <Card className="rounded-3xl border-none shadow-sm bg-card">
              <CardContent className="p-6">
                {badges?.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <Medal className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">{t.noBadges}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {badges?.map(ub => (
                      <div key={ub.badge.id} className="flex flex-col items-center text-center p-4 rounded-2xl bg-gradient-to-b from-background to-muted border border-border/60 shadow-sm hover:shadow-md transition-all">
                        <div className="w-16 h-16 mb-3 relative">
                          <div className="absolute inset-0 bg-accent/20 rounded-full blur-xl"></div>
                          <img src={ub.badge.iconUrl} alt={ub.badge.name} className="w-full h-full object-contain relative z-10 drop-shadow-md" />
                        </div>
                        <span className="text-sm font-bold line-clamp-2 leading-tight">
                          {lang === 'ar' ? ub.badge.nameAr : ub.badge.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
