import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAnalyticsSummary, useListSubmissions } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";
import { Trees, Target, Users, ArrowRight, ChevronDown, Leaf, Globe2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";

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
    heroTitle: "١٠ ملايين شجرة بحلول ٢٠٣٠",
    heroSubtitle: "انضم إلى مهمة تحويل الرياض إلى واحة خضراء. كل شجرة تُزرع هي خطوة نحو مستقبل مستدام لمدينتنا.",
    joinMovement: "انضم للحملة",
    viewMap: "شاهد الخريطة المباشرة",
    progressTitle: "تقدمنا نحو ١٠ ملايين",
    treesPlanted: "أشجار زُرعت",
    target: "الهدف",
    citizensParticipating: "مواطنون مشاركون",
    recentActivity: "النشاط الأخير",
    plantedIn: "زرع شجرة في",
    ago: "مضت",
  }
};

const MotionNumber = ({ value }: { value: number }) => {
  return (
    <motion.span
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {value.toLocaleString()}
    </motion.span>
  );
};

export default function Landing() {
  const { lang, user } = useAuth();
  const t = i18n[lang];

  const { data: stats } = useGetAnalyticsSummary();
  const { data: recent } = useListSubmissions({ limit: 5, status: "approved" });

  const progress = stats ? (stats.totalTrees / stats.targetTrees) * 100 : 0;

  return (
    <div className="flex flex-col min-h-screen font-sans bg-background selection:bg-primary selection:text-white">
      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 w-full h-full bg-primary/90">
          <iframe
            src="https://www.youtube.com/embed/kCmkdwGyLmw?autoplay=1&mute=1&loop=1&playlist=kCmkdwGyLmw&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1"
            title="Riyadh Drone 4K"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] max-w-none pointer-events-none opacity-60"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        </div>
        
        {/* Elegant green-tinted overlay — no black */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/50 via-primary/30 to-primary/70 z-10" />

        <div className="container relative z-20 mx-auto px-6 text-center text-white mt-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center mb-8"
          >
            <Logo light className="scale-150 transform" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-6xl md:text-8xl lg:text-9xl font-bold mb-6 tracking-tight drop-shadow-2xl"
          >
            {lang === 'ar' ? 'الرياض الخضراء' : 'Green Riyadh'}
          </motion.h1>
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-2xl md:text-4xl font-light text-white/90 mb-8 font-display"
          >
            {t.heroTitle}
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            {t.heroSubtitle}
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            {!user && (
              <Link href="/register">
                <Button size="lg" className="rounded-full shadow-gold hover:shadow-lg transition-all duration-300 bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-10 h-16 w-full sm:w-auto">
                  {t.joinMovement} <ArrowRight className="ml-2 w-5 h-5 rtl:rotate-180 rtl:ml-0 rtl:mr-2" />
                </Button>
              </Link>
            )}
            <Link href="/map">
              <Button size="lg" variant="outline" className="rounded-full bg-white/5 border-white/30 text-white hover:bg-white/10 hover:text-white backdrop-blur-md text-lg px-10 h-16 w-full sm:w-auto transition-all duration-300">
                {t.viewMap}
              </Button>
            </Link>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-white/70 animate-bounce"
        >
          <ChevronDown className="w-8 h-8" />
        </motion.div>
      </section>

      {/* Stats & Progress Section */}
      <section className="py-24 px-6 bg-background relative z-30 -mt-10 rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1)]">
        <div className="container mx-auto max-w-5xl">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-primary">{t.progressTitle}</h2>
            <div className="max-w-3xl mx-auto">
              <div className="flex justify-between text-lg mb-3 font-medium px-1">
                <span className="text-primary font-bold text-2xl"><MotionNumber value={stats?.totalTrees || 0} /> {t.treesPlanted}</span>
                <span className="text-muted-foreground"><MotionNumber value={stats?.targetTrees || 10000000} /> {t.target}</span>
              </div>
              <div className="relative h-4 bg-muted rounded-full overflow-hidden shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${progress}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full"
                />
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Leaf, value: stats?.totalTrees || 0, label: t.treesPlanted, color: "text-primary" },
              { icon: Users, value: stats?.totalCitizens || 0, label: t.citizensParticipating, color: "text-accent" },
              { icon: Globe2, value: progress.toFixed(1), label: t.target + " %", color: "text-primary", isPercent: true }
            ].map((stat, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
                className="bg-card rounded-3xl p-8 text-center shadow-lg border border-border/50 hover:-translate-y-2 transition-transform duration-300"
              >
                <div className={`w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-6 ${stat.color}`}>
                  <stat.icon className="w-8 h-8" />
                </div>
                <div className="font-display text-5xl font-bold mb-2 text-foreground">
                  <MotionNumber value={Number(stat.value)} />
                  {stat.isPercent && "%"}
                </div>
                <div className="text-muted-foreground font-medium text-lg uppercase tracking-wider">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <h2 className="font-display text-4xl font-bold text-primary">{t.recentActivity}</h2>
            <Link href="/leaderboard">
              <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/5 rounded-full">
                View Leaderboard <ArrowRight className="w-4 h-4 ml-2 rtl:rotate-180 rtl:ml-0 rtl:mr-2" />
              </Button>
            </Link>
          </motion.div>
          
          <div className="space-y-6">
            {recent?.submissions?.map((sub, idx) => (
              <motion.div 
                key={sub.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-card p-6 rounded-2xl shadow-sm border border-border flex items-center gap-6 group hover:shadow-md transition-all duration-300"
              >
                <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center shrink-0 overflow-hidden relative border-2 border-primary/20">
                  {sub.photoUrl ? (
                    <img src={sub.photoUrl} alt="Tree" className="w-full h-full object-cover" />
                  ) : (
                    <Trees className="w-8 h-8 text-primary" />
                  )}
                  <div className="absolute inset-0 bg-primary/20 mix-blend-overlay group-hover:opacity-0 transition-opacity" />
                </div>
                <div className="flex-grow">
                  <p className="text-xl font-medium text-foreground">
                    {lang === 'ar' ? sub.userNameAr || sub.userName : sub.userName}
                    <span className="text-muted-foreground font-normal mx-2 text-base">{t.plantedIn}</span>
                    <span className="font-semibold text-primary">{sub.districtName}</span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    {formatDistanceToNow(new Date(sub.createdAt), { 
                      addSuffix: true,
                      locale: lang === 'ar' ? arSA : enUS 
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
