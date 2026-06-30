import { useAuth } from "@/contexts/AuthContext";
import { useListBadges, useGetUserBadges } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Medal, Lock, Trees, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const i18n = {
  en: {
    title: "Badges & Achievements",
    desc: "Earn badges by planting trees and accumulating points. Displayed proudly on your profile and the leaderboard.",
    earned: "Earned on",
    locked: "Locked",
    reqPoints: "pts req.",
    reqTrees: "trees req.",
  },
  ar: {
    title: "الأوسمة والإنجازات",
    desc: "احصل على الأوسمة من خلال زراعة الأشجار وجمع النقاط. تُعرض بفخر في ملفك الشخصي وقائمة المتصدرين.",
    earned: "تم الحصول عليه في",
    locked: "مغلق",
    reqPoints: "نقطة مطلوبة",
    reqTrees: "شجرة مطلوبة",
  }
};

export default function Badges() {
  const { lang, user } = useAuth();
  const t = i18n[lang];

  const { data: allBadges } = useListBadges();
  const { data: userBadges } = useGetUserBadges(user?.id || 0, {
    query: { enabled: !!user?.id }
  });

  const isBadgeEarned = (badgeId: number) => {
    return userBadges?.some(ub => ub.badge.id === badgeId);
  };

  const getEarnedDate = (badgeId: number) => {
    const ub = userBadges?.find(b => b.badge.id === badgeId);
    if (!ub) return null;
    return new Date(ub.earnedAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
          <Medal className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t.title}</h1>
        <p className="text-muted-foreground text-lg">{t.desc}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {allBadges?.map(badge => {
          const earned = isBadgeEarned(badge.id);
          const earnedDate = getEarnedDate(badge.id);

          return (
            <Card 
              key={badge.id} 
              className={cn(
                "relative overflow-hidden transition-all duration-300 border-2",
                earned ? "border-accent/50 shadow-md bg-card" : "border-border bg-muted/30 opacity-70 grayscale"
              )}
            >
              {!earned && (
                <div className="absolute top-3 right-3 text-muted-foreground z-10">
                  <Lock className="w-5 h-5" />
                </div>
              )}
              
              {earned && (
                <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
              )}

              <CardHeader className="text-center pb-2 pt-6">
                <img 
                  src={badge.iconUrl} 
                  alt={badge.name} 
                  className={cn("w-20 h-20 mx-auto object-contain transition-transform duration-500", earned ? "scale-110" : "")} 
                />
                <CardTitle className="text-xl mt-4">
                  {lang === 'ar' ? badge.nameAr : badge.name}
                </CardTitle>
                <CardDescription className="line-clamp-2 min-h-[2.5rem]">
                  {lang === 'ar' ? badge.descriptionAr : badge.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-6">
                <div className="flex flex-col gap-2 text-sm mt-2">
                  <div className="flex items-center justify-between px-3 py-1.5 rounded-md bg-background border border-border">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Trees className="w-4 h-4 text-primary" /> {t.reqTrees}
                    </span>
                    <span className={cn("font-bold", (user?.treesPlanted || 0) >= badge.treesRequired ? "text-primary" : "")}>
                      {badge.treesRequired}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-1.5 rounded-md bg-background border border-border">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Star className="w-4 h-4 text-accent" /> {t.reqPoints}
                    </span>
                    <span className={cn("font-bold", (user?.points || 0) >= badge.pointsRequired ? "text-accent" : "")}>
                      {badge.pointsRequired}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border text-center text-xs font-medium">
                  {earned ? (
                    <span className="text-accent">{t.earned} {earnedDate}</span>
                  ) : (
                    <span className="text-muted-foreground uppercase tracking-wider">{t.locked}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}