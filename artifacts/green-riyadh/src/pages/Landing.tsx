import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAnalyticsSummary, useListSubmissions } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";
import { Trees, Target, Users, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";

const i18n = {
  en: {
    heroTitle: "10 Million Trees by 2030",
    heroSubtitle: "Join the mission to transform Riyadh into a green oasis. Every tree planted is a step towards a sustainable future for our city.",
    joinMovement: "Join the Movement",
    viewMap: "View Live Map",
    progressTitle: "Our Progress Towards 10M",
    treesPlanted: "Trees Planted",
    target: "Target",
    citizensParticipating: "Citizens Participating",
    recentActivity: "Recent Activity",
    plantedIn: "planted a tree in",
    ago: "ago",
  },
  ar: {
    heroTitle: "10 ملايين شجرة بحلول 2030",
    heroSubtitle: "انضم إلى مهمة تحويل الرياض إلى واحة خضراء. كل شجرة تُزرع هي خطوة نحو مستقبل مستدام لمدينتنا.",
    joinMovement: "انضم للحملة",
    viewMap: "شاهد الخريطة المباشرة",
    progressTitle: "تقدمنا نحو 10 ملايين",
    treesPlanted: "أشجار زُرعت",
    target: "الهدف",
    citizensParticipating: "مواطنون مشاركون",
    recentActivity: "النشاط الأخير",
    plantedIn: "زرع شجرة في",
    ago: "مضت",
  }
};

export default function Landing() {
  const { lang, user } = useAuth();
  const t = i18n[lang];

  const { data: stats } = useGetAnalyticsSummary();
  const { data: recent } = useListSubmissions({ limit: 5, status: "approved" });

  const progress = stats ? (stats.totalTrees / stats.targetTrees) * 100 : 0;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="container mx-auto max-w-5xl relative z-10 text-center">
          <Trees className="w-24 h-24 mx-auto mb-8 text-accent" />
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            {t.heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-primary-foreground/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            {t.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!user && (
              <Link href="/register">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 w-full sm:w-auto text-lg px-8 h-14">
                  {t.joinMovement} <ArrowRight className="ml-2 w-5 h-5 rtl:rotate-180 rtl:ml-0 rtl:mr-2" />
                </Button>
              </Link>
            )}
            <Link href="/map">
              <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 w-full sm:w-auto text-lg px-8 h-14 backdrop-blur-sm">
                {t.viewMap}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Progress Section */}
      <section className="py-16 px-4 bg-background">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-card rounded-2xl shadow-xl p-8 -mt-28 relative z-20 border border-border">
            <h2 className="text-2xl font-bold text-center mb-8">{t.progressTitle}</h2>
            
            <div className="mb-8">
              <div className="flex justify-between text-sm mb-2 font-medium">
                <span className="text-primary">{stats?.totalTrees.toLocaleString() || '0'} {t.treesPlanted}</span>
                <span className="text-muted-foreground">{stats?.targetTrees.toLocaleString() || '10,000,000'} {t.target}</span>
              </div>
              <Progress value={progress} className="h-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x rtl:divide-x-reverse divide-border">
              <div className="p-4">
                <Trees className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-3xl font-bold text-foreground mb-1">{stats?.totalTrees.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">{t.treesPlanted}</div>
              </div>
              <div className="p-4">
                <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-3xl font-bold text-foreground mb-1">{stats?.totalCitizens.toLocaleString() || '0'}</div>
                <div className="text-sm text-muted-foreground">{t.citizensParticipating}</div>
              </div>
              <div className="p-4">
                <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-3xl font-bold text-foreground mb-1">{progress.toFixed(2)}%</div>
                <div className="text-sm text-muted-foreground">{t.target}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="py-16 px-4 bg-muted/30 flex-grow">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold mb-8 text-center">{t.recentActivity}</h2>
          <div className="space-y-4">
            {recent?.submissions?.map((sub) => (
              <div key={sub.id} className="bg-card p-4 rounded-lg shadow-sm border border-border flex items-center gap-4 hover-elevate">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Trees className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-grow">
                  <p className="font-medium">
                    {lang === 'ar' ? sub.userNameAr || sub.userName : sub.userName}
                    <span className="text-muted-foreground font-normal mx-1">{t.plantedIn}</span>
                    {lang === 'ar' ? sub.districtNameAr || sub.districtName : sub.districtName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(sub.createdAt), { 
                      addSuffix: true,
                      locale: lang === 'ar' ? arSA : enUS 
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}