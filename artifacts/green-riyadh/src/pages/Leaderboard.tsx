import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetLeaderboard, useListDistricts, GetLeaderboardPeriod } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Medal, Trees, Star, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

const i18n = {
  en: {
    title: "Leaderboard",
    desc: "Top contributors transforming our city",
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
    title: "المتصدرين",
    desc: "أبرز المساهمين في تحويل مدينتنا",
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
    switch(rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500 mx-auto" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400 mx-auto" />;
      case 3: return <Medal className="w-6 h-6 text-amber-700 mx-auto" />;
      default: return <span className="font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Trophy className="w-8 h-8 text-accent" />
            {t.title}
          </h1>
          <p className="text-muted-foreground">{t.desc}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <Tabs value={period} onValueChange={(v) => setPeriod(v as GetLeaderboardPeriod)} className="w-full sm:w-[300px]">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="alltime">{t.alltime}</TabsTrigger>
              <TabsTrigger value="monthly">{t.monthly}</TabsTrigger>
              <TabsTrigger value="quarterly">{t.quarterly}</TabsTrigger>
            </TabsList>
          </Tabs>

          <Select value={districtId} onValueChange={setDistrictId}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder={t.filterDistrict} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.allDistricts}</SelectItem>
              {districts?.map(d => (
                <SelectItem key={d.id} value={d.id.toString()}>
                  {lang === 'ar' ? d.nameAr : d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-border shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
              <tr>
                <th scope="col" className="px-6 py-4 text-center w-16">{t.rank}</th>
                <th scope="col" className="px-6 py-4">{t.citizen}</th>
                <th scope="col" className="px-6 py-4 text-center">{t.trees}</th>
                <th scope="col" className="px-6 py-4 text-center">{t.points}</th>
                <th scope="col" className="px-6 py-4 text-center">{t.badges}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {leaderboard?.map((entry, idx) => {
                const isCurrentUser = user?.id === entry.userId;
                return (
                  <tr 
                    key={`${entry.userId}-${period}`}
                    className={cn(
                      "hover:bg-muted/30 transition-colors animate-in fade-in slide-in-from-bottom-2",
                      isCurrentUser ? "bg-primary/5 font-medium" : "bg-card"
                    )}
                    style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'both' }}
                  >
                    <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                      {getRankBadge(entry.rank)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <Avatar className={cn("h-10 w-10 border-2", 
                          entry.rank === 1 ? "border-yellow-500" : 
                          entry.rank === 2 ? "border-gray-400" : 
                          entry.rank === 3 ? "border-amber-700" : "border-transparent"
                        )}>
                          <AvatarImage src={entry.avatarUrl || ''} />
                          <AvatarFallback className={isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
                            {getInitials(lang === 'ar' ? entry.nameAr : entry.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold text-base">
                            {lang === 'ar' ? entry.nameAr : entry.name}
                            {isCurrentUser && <span className="ml-2 text-xs text-primary font-normal px-2 py-0.5 bg-primary/10 rounded-full">You</span>}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {lang === 'ar' ? entry.districtNameAr || entry.districtName : entry.districtName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 font-bold text-lg">
                        <Trees className="w-4 h-4 text-primary" />
                        {entry.treesPlanted}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 font-bold text-lg text-accent">
                        <Star className="w-4 h-4 text-accent fill-accent/20" />
                        {entry.points}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-sm font-semibold">
                        {entry.badgeCount || 0}
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {leaderboard?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    No citizens found for this period/district.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}