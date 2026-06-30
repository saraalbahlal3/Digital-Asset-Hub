import { useAuth } from "@/contexts/AuthContext";
import { useListSubmissions, useGetUserBadges } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trees, Plus, Medal, Star, Clock, CheckCircle, XCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";

const i18n = {
  en: {
    welcome: "Welcome",
    points: "Points",
    treesPlanted: "Trees Planted",
    rank: "City Rank",
    submitNew: "Submit New Tree",
    recentSubs: "Recent Submissions",
    badges: "My Badges",
    statusPending: "Pending Verification",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    noSubs: "No trees submitted yet.",
    noBadges: "No badges earned yet. Plant more trees to unlock them!",
    viewAll: "View All",
    pointsToNext: "100 pts minimum to rank on leaderboard",
  },
  ar: {
    welcome: "مرحباً",
    points: "النقاط",
    treesPlanted: "الأشجار المزروعة",
    rank: "المركز في المدينة",
    submitNew: "تسجيل شجرة جديدة",
    recentSubs: "الطلبات الأخيرة",
    badges: "أوسمتي",
    statusPending: "قيد المراجعة",
    statusApproved: "مقبول",
    statusRejected: "مرفوض",
    noSubs: "لم تقم بتسجيل أي أشجار بعد.",
    noBadges: "لم تحصل على أوسمة بعد. ازرع المزيد لفتحها!",
    viewAll: "عرض الكل",
    pointsToNext: "100 نقطة كحد أدنى للظهور في قائمة المتصدرين",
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
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Clock className="w-5 h-5 text-yellow-500" />;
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
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {t.welcome}, {lang === 'ar' ? user?.nameAr || user?.name : user?.name}
          </h1>
          {user?.districtName && (
            <p className="text-muted-foreground">{user.districtName}</p>
          )}
        </div>
        <Link href="/submit">
          <Button size="lg" className="gap-2">
            <Plus className="w-5 h-5" />
            {t.submitNew}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-primary text-primary-foreground border-none">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-primary-foreground/80 font-medium mb-1">{t.treesPlanted}</p>
              <h2 className="text-4xl font-bold">{user?.treesPlanted || 0}</h2>
            </div>
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
              <Trees className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">{t.points}</p>
              <h2 className="text-4xl font-bold text-accent">{user?.points || 0}</h2>
              {user && user.points < 100 && (
                <p className="text-xs text-muted-foreground mt-1">{t.pointsToNext}</p>
              )}
            </div>
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
              <Star className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">{t.rank}</p>
              <h2 className="text-4xl font-bold">
                {user?.rank ? `#${user.rank}` : '-'}
              </h2>
            </div>
            <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center">
              <Medal className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t.recentSubs}</CardTitle>
            </CardHeader>
            <CardContent>
              {submissionsData?.submissions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-lg">
                  <Trees className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>{t.noSubs}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissionsData?.submissions.map(sub => (
                    <div key={sub.id} className="flex items-center gap-4 p-4 rounded-lg border border-border bg-muted/20">
                      <div className="w-16 h-16 rounded overflow-hidden shrink-0 bg-muted">
                        <img src={sub.photoUrl} alt="Tree" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-semibold">
                          {lang === 'ar' ? sub.locationNameAr || sub.locationName : sub.locationName}
                        </h4>
                        <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                          <span>{formatDistanceToNow(new Date(sub.createdAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true })}</span>
                          <span>•</span>
                          <span>{lang === 'ar' ? sub.districtName : sub.districtName}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 text-sm font-medium">
                        <div className="flex items-center gap-1">
                          {getStatusText(sub.status)}
                          {getStatusIcon(sub.status)}
                        </div>
                        {sub.status === 'approved' && (
                          <span className="text-accent">+{sub.pointsAwarded} pts</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t.badges}</CardTitle>
              <Link href="/badges" className="text-sm text-primary hover:underline">
                {t.viewAll}
              </Link>
            </CardHeader>
            <CardContent>
              {badges?.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Medal className="w-10 h-10 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">{t.noBadges}</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {badges?.map(ub => (
                    <div key={ub.badge.id} className="flex flex-col items-center text-center p-3 rounded-lg bg-muted/30 border border-border">
                      <img src={ub.badge.iconUrl} alt={ub.badge.name} className="w-12 h-12 mb-2" />
                      <span className="text-sm font-medium line-clamp-2">
                        {lang === 'ar' ? ub.badge.nameAr : ub.badge.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}