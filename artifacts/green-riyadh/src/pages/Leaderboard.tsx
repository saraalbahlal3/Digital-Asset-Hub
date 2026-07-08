import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetLeaderboard, useListDistricts, GetLeaderboardPeriod } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Trees, Star, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Hall of Fame",
    desc: "The champions transforming Riyadh into a green oasis.",
    alltime: "All Time",
    monthly: "This Month",
    quarterly: "This Quarter",
    filterDistrict: "Filter by District",
    allDistricts: "All Riyadh",
    rank: "Rank",
    citizen: "Citizen",
    trees: "Trees",
    points: "Points",
    badges: "Badges",
  },
  ar: {
    title: "لوحة الشرف",
    desc: "الأبطال الذين يحولون الرياض إلى واحة خضراء.",
    alltime: "كل الوقت",
    monthly: "هذا الشهر",
    quarterly: "هذا الربع",
    filterDistrict: "تصفية حسب الحي",
    allDistricts: "كل الرياض",
    rank: "المركز",
    citizen: "المواطن",
    trees: "الأشجار",
    points: "النقاط",
    badges: "الأوسمة",
  }
};

export default function Leaderboard() {
  const { lang, user } = useAuth();
  const t = i18n[lang];
  const [period, setPeriod] = useState<GetLeaderboardPeriod>('alltime');
  const [districtId, setDistrictId] = useState<string>("all");

  const { data: districts } = useListDistricts();
  const { data: leaderboard } = useGetLeaderboard({
    period,
    districtId: districtId !== "all" ? parseInt(districtId) : undefined,
    limit: 50
  });

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <div className="w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mx-auto ring-4 ring-yellow-50"><Crown className="w-5 h-5" /></div>;
    if (rank === 2) return <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto ring-4 ring-slate-50 font-bold text-lg">2</div>;
    if (rank === 3) return <div className="w-10 h-10 rounded-full bg-amber-100/50 text-amber-700 flex items-center justify-center mx-auto ring-4 ring-amber-50/50 font-bold text-lg">3</div>;
    return <span className="font-bold text-muted-foreground text-lg w-10 block text-center mx-auto">{rank}</span>;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const topThree = leaderboard?.slice(0, 3) || [];
  const rest = leaderboard?.slice(3) || [];

  // Reorder top three for visual podium: 2nd, 1st, 3rd
  const podiumOrder = [];
  if (topThree[1]) podiumOrder.push({ ...topThree[1], position: 'left' });
  if (topThree[0]) podiumOrder.push({ ...topThree[0], position: 'center' });
  if (topThree[2]) podiumOrder.push({ ...topThree[2], position: 'right' });

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-12 pb-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-2xl mx-auto">
            <Trophy className="w-16 h-16 text-accent mx-auto mb-6 drop-shadow-lg" />
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-md">
              {t.title}
            </h1>
            <p className="text-xl text-white/80 font-light">{t.desc}</p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-5xl -mt-20 relative z-20">
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card p-4 md:p-8 mb-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
            <Tabs value={period} onValueChange={(v) => setPeriod(v as GetLeaderboardPeriod)} className="w-full md:w-[400px]">
              <TabsList className="grid w-full grid-cols-3 h-14 rounded-2xl bg-muted p-1.5">
                <TabsTrigger value="alltime" className="rounded-xl text-base">{t.alltime}</TabsTrigger>
                <TabsTrigger value="monthly" className="rounded-xl text-base">{t.monthly}</TabsTrigger>
                <TabsTrigger value="quarterly" className="rounded-xl text-base">{t.quarterly}</TabsTrigger>
              </TabsList>
            </Tabs>

            <Select value={districtId} onValueChange={setDistrictId}>
              <SelectTrigger className="w-full md:w-[250px] h-14 rounded-2xl bg-muted/50 border-transparent focus:ring-primary/50 text-base">
                <SelectValue placeholder={t.filterDistrict} />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="all" className="py-3">{t.allDistricts}</SelectItem>
                {districts?.map(d => (
                  <SelectItem key={d.id} value={d.id.toString()} className="py-3">
                    {lang === 'ar' ? d.nameAr : d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Podium Visualization */}
          {podiumOrder.length > 0 && (
            <div className="flex justify-center items-end min-h-[26rem] sm:min-h-[28rem] mb-16 gap-2 md:gap-6 border-b border-border/50 pb-8 pt-10 px-4 overflow-x-hidden">
              {podiumOrder.map((entry, idx) => {
                const isCenter = entry.position === 'center';
                const height = isCenter ? 'h-48' : entry.position === 'left' ? 'h-36' : 'h-28';
                const delay = isCenter ? 0.2 : entry.position === 'left' ? 0.4 : 0.6;
                const isCurrentUser = user?.id === entry.userId;
                
                return (
                  <motion.div 
                    key={`podium-${entry.userId}`}
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay, type: "spring", bounce: 0.4 }}
                    className="flex flex-col items-center w-28 md:w-40 relative z-10"
                  >
                    {isCenter && <Crown className="w-8 h-8 text-accent mb-2 shrink-0 drop-shadow-md animate-bounce relative z-20" />}
                    <Avatar className={cn(
                      "mb-4 shrink-0 shadow-xl border-4 transition-transform hover:scale-110 relative z-20",
                      isCenter ? "w-24 h-24 border-accent" : "w-20 h-20 border-border"
                    )}>
                      <AvatarImage src={entry.avatarUrl || ''} />
                      <AvatarFallback className={isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground text-xl"}>
                        {getInitials(lang === 'ar' ? entry.nameAr : entry.name)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="text-center mb-4 w-full px-2 relative z-20">
                      <div className="font-bold text-sm md:text-base leading-snug break-words">
                        {lang === 'ar' ? entry.nameAr : entry.name}
                      </div>
                      <div className="text-xs text-primary font-semibold mt-0.5">
                        {entry.points} pts
                      </div>
                    </div>

                    <div className={cn("w-full rounded-t-xl bg-gradient-to-t border-t border-x border-white/20 shadow-inner flex justify-center pt-4 shrink-0 relative z-0", 
                      height,
                      isCenter ? "from-accent/20 to-accent/40" : entry.position === 'left' ? "from-slate-200/50 to-slate-300/80" : "from-amber-200/30 to-amber-300/50"
                    )}>
                      <span className="font-display font-bold text-4xl opacity-50">{entry.rank}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* List View */}
          <div className="space-y-4">
            {rest.map((entry, idx) => {
              const isCurrentUser = user?.id === entry.userId;
              return (
                <motion.div 
                  key={`${entry.userId}-${period}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-2xl transition-colors border border-transparent",
                    isCurrentUser ? "bg-primary/5 border-primary/20 shadow-sm" : "hover:bg-muted/50"
                  )}
                >
                  <div className="w-12 shrink-0 flex justify-center">
                    {getRankBadge(entry.rank)}
                  </div>
                  
                  <Avatar className="h-12 w-12 border border-border shrink-0">
                    <AvatarImage src={entry.avatarUrl || ''} />
                    <AvatarFallback className={isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
                      {getInitials(lang === 'ar' ? entry.nameAr : entry.name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-grow min-w-0">
                    <div className="font-bold text-lg truncate flex items-center gap-2">
                      {lang === 'ar' ? entry.nameAr : entry.name}
                      {isCurrentUser && <span className="text-[10px] uppercase tracking-wider bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">You</span>}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {lang === 'ar' ? entry.districtNameAr || entry.districtName : entry.districtName}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="hidden sm:flex flex-col items-end">
                      <span className="text-xs text-muted-foreground uppercase font-semibold">{t.trees}</span>
                      <span className="font-bold text-lg flex items-center gap-1"><Trees className="w-4 h-4 text-primary" /> {entry.treesPlanted}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-muted-foreground uppercase font-semibold">{t.points}</span>
                      <span className="font-bold text-lg text-accent flex items-center gap-1"><Star className="w-4 h-4 fill-accent" /> {entry.points}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {leaderboard?.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg">No citizens found for this period/district.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
