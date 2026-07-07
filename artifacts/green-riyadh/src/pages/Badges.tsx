import { useAuth } from "@/contexts/AuthContext";
import { useListBadges, useGetUserBadges } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Medal, Lock, Trees, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Accolades",
    desc: "Symbols of your dedication. Earned by planting trees and making an impact.",
    earned: "Earned",
    locked: "Locked",
    reqPoints: "pts",
    reqTrees: "trees",
  },
  ar: {
    title: "الأوسمة",
    desc: "رموز لتفانيك. تُكتسب من خلال زراعة الأشجار وصنع التأثير.",
    earned: "مكتسب",
    locked: "مغلق",
    reqPoints: "نقطة",
    reqTrees: "شجرة",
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
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-12 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-6xl relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
            <Medal className="w-16 h-16 text-accent mx-auto mb-6 drop-shadow-lg" />
            <h1 className="font-display text-5xl font-bold text-white mb-4">
              {t.title}
            </h1>
            <p className="text-xl text-white/80 font-light">{t.desc}</p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-6xl -mt-12 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {allBadges?.map((badge, idx) => {
            const earned = isBadgeEarned(badge.id);
            const earnedDate = getEarnedDate(badge.id);

            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
              >
                <Card 
                  className={cn(
                    "rounded-[2rem] border-none shadow-lg overflow-hidden h-full flex flex-col relative transition-all duration-500",
                    earned ? "bg-card hover:-translate-y-2 hover:shadow-xl" : "bg-muted/80 opacity-80"
                  )}
                >
                  {earned && (
                    <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-50 pointer-events-none" />
                  )}
                  
                  {!earned && (
                    <div className="absolute top-4 right-4 text-muted-foreground/50 z-10">
                      <Lock className="w-5 h-5" />
                    </div>
                  )}

                  <CardContent className="p-8 flex flex-col items-center text-center flex-grow relative z-10">
                    <div className="w-24 h-24 mb-6 relative">
                      {earned && <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl"></div>}
                      <img 
                        src={badge.iconUrl} 
                        alt={badge.name} 
                        className={cn("w-full h-full object-contain relative z-10 transition-transform duration-700", earned ? "scale-110 drop-shadow-lg" : "grayscale opacity-50")} 
                      />
                    </div>
                    
                    <h3 className={cn("font-display text-2xl font-bold mb-2", earned ? "text-foreground" : "text-muted-foreground")}>
                      {lang === 'ar' ? badge.nameAr : badge.name}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-grow">
                      {lang === 'ar' ? badge.descriptionAr : badge.description}
                    </p>

                    <div className="w-full flex justify-center gap-4 mb-6">
                      <div className="flex flex-col items-center">
                        <span className="text-xs uppercase font-bold text-muted-foreground">{t.reqTrees}</span>
                        <span className={cn("font-bold text-lg flex items-center gap-1", (user?.treesPlanted || 0) >= badge.treesRequired ? "text-primary" : "text-muted-foreground")}>
                          <Trees className="w-4 h-4" /> {badge.treesRequired}
                        </span>
                      </div>
                      <div className="w-px h-8 bg-border"></div>
                      <div className="flex flex-col items-center">
                        <span className="text-xs uppercase font-bold text-muted-foreground">{t.reqPoints}</span>
                        <span className={cn("font-bold text-lg flex items-center gap-1", (user?.points || 0) >= badge.pointsRequired ? "text-accent" : "text-muted-foreground")}>
                          <Star className="w-4 h-4" /> {badge.pointsRequired}
                        </span>
                      </div>
                    </div>

                    <div className={cn("text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full w-full", earned ? "bg-accent/10 text-accent" : "bg-muted-foreground/10 text-muted-foreground")}>
                      {earned ? `${t.earned} ${earnedDate}` : t.locked}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
