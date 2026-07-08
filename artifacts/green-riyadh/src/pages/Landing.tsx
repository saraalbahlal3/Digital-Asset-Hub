import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAnalyticsSummary, useListSubmissions } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";
import { Trees, Target, Users, ArrowRight, ChevronDown, Leaf, Globe2, Sprout, ShieldCheck, MapPin, Camera, Award, BarChart3, Trophy, BadgeCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import riyadhVideo from "@/assets/riyadh-bg.mp4";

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
    valuesTitle: "Our Values",
    valuesSub: "The principles that guide every tree we plant.",
    values: [
      { title: "Environmental Stewardship", desc: "We protect and restore Riyadh's ecosystem for future generations, treating every tree as a long-term commitment to the land." },
      { title: "Community Action", desc: "Change is driven by citizens. Every resident of Riyadh has a role to play and a legacy to leave in our city's green future." },
      { title: "Vision 2030 Alignment", desc: "Green Riyadh is a pillar of Saudi Arabia's national transformation plan — building a liveable, sustainable capital for all." },
      { title: "Radical Transparency", desc: "Every submission is photo-verified and geotagged. Our live map and open data ensure accountability from seed to canopy." },
    ],
    servicesTitle: "Our Services",
    servicesSub: "Everything you need to plant, track, and celebrate your impact.",
    services: [
      { title: "Tree Submission", desc: "Submit a planting with a photo and GPS location. Our verifiers review and approve within 48 hours." },
      { title: "Live Impact Map", desc: "See every verified tree across all 12 Riyadh districts in real time — watch the city turn green." },
      { title: "Achievement Badges", desc: "Earn recognition as you hit milestones. Unlock badges from Seedling to Desert Guardian." },
      { title: "Analytics Dashboard", desc: "Track district-by-district progress, quarterly trends, and your personal contribution stats." },
      { title: "Community Leaderboard", desc: "Compete with fellow citizens, celebrate top planters, and inspire others to join the movement." },
      { title: "Expert Verification", desc: "Trained verifiers validate every submission to ensure our data is accurate and our impact is real." },
    ],
    ctaTitle: "Ready to plant your first tree?",
    ctaSub: "Join thousands of Riyadh citizens already making a difference.",
    ctaBtn: "Get Started",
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
    valuesTitle: "قيمنا",
    valuesSub: "المبادئ التي تقود كل شجرة نزرعها.",
    values: [
      { title: "الإشراف البيئي", desc: "نحمي النظام البيئي في الرياض ونستعيده للأجيال القادمة، معاملين كل شجرة كالتزام طويل الأمد بالأرض." },
      { title: "العمل المجتمعي", desc: "التغيير يقوده المواطنون. لكل ساكن في الرياض دور يؤديه وإرث يتركه في المستقبل الأخضر لمدينتنا." },
      { title: "التوافق مع رؤية 2030", desc: "الرياض الخضراء ركيزة أساسية في خطة التحول الوطنية للمملكة العربية السعودية، نحو عاصمة صالحة للعيش ومستدامة." },
      { title: "الشفافية الكاملة", desc: "كل مشاركة موثقة بالصور ومحددة الموقع الجغرافي. خريطتنا المباشرة وبياناتنا المفتوحة تضمن المساءلة من البذرة حتى النضج." },
    ],
    servicesTitle: "خدماتنا",
    servicesSub: "كل ما تحتاجه لزراعة الأشجار وتتبع أثرك والاحتفاء به.",
    services: [
      { title: "تقديم الأشجار", desc: "أرسل مشاركتك بصورة وموقع جغرافي. يراجع المحققون لدينا ويوافقون خلال 48 ساعة." },
      { title: "خريطة الأثر المباشرة", desc: "شاهد كل شجرة موثقة في جميع الأحياء الـ12 في الرياض بشكل فوري — راقب المدينة تتحول إلى اللون الأخضر." },
      { title: "شارات الإنجازات", desc: "احصل على تقدير عند بلوغ المعالم. افتح الشارات من مرحلة البادرة حتى حارس الصحراء." },
      { title: "لوحة التحليلات", desc: "تتبع تقدم كل حي، والاتجاهات الفصلية، وإحصائيات مساهمتك الشخصية." },
      { title: "لوحة المتصدرين", desc: "تنافس مع المواطنين الآخرين، واحتفل بالمزارعين المتميزين، وألهم الآخرين للانضمام." },
      { title: "التحقق من الخبراء", desc: "يتحقق المحققون المدربون من كل مشاركة لضمان دقة بياناتنا وحقيقة أثرنا." },
    ],
    ctaTitle: "هل أنت مستعد لزراعة أول شجرة؟",
    ctaSub: "انضم إلى آلاف مواطني الرياض الذين يُحدثون فرقاً بالفعل.",
    ctaBtn: "ابدأ الآن",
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
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          >
            <source src={riyadhVideo} type="video/mp4" />
          </video>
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

      {/* ── VALUES ──────────────────────────────────────────────── */}
      <section className="py-28 px-6 bg-background">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.25em] text-accent mb-4">
              {lang === "ar" ? "ما نؤمن به" : "What We Stand For"}
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-primary mb-4">{t.valuesTitle}</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">{t.valuesSub}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {([
              { icon: Sprout,      color: "bg-primary/10 text-primary" },
              { icon: Users,       color: "bg-accent/15 text-accent" },
              { icon: Target,      color: "bg-primary/10 text-primary" },
              { icon: ShieldCheck, color: "bg-accent/15 text-accent" },
            ] as const).map(({ icon: Icon, color }, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.12 }}
                className="flex gap-6 bg-card border border-border/50 rounded-3xl p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground mb-2">{t.values[idx].title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{t.values[idx].desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ────────────────────────────────────────────── */}
      <section className="py-28 px-6 bg-primary relative overflow-hidden">
        {/* decorative blobs */}
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full bg-accent/10 pointer-events-none" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.25em] text-accent mb-4">
              {lang === "ar" ? "ما نقدمه" : "What We Offer"}
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">{t.servicesTitle}</h2>
            <p className="text-white/70 text-lg max-w-xl mx-auto">{t.servicesSub}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {([
              { icon: Camera,    href: "/submit"      },
              { icon: MapPin,    href: "/map"         },
              { icon: Award,     href: "/badges"      },
              { icon: BarChart3, href: "/analytics"   },
              { icon: Trophy,    href: "/leaderboard" },
              { icon: BadgeCheck,href: "/verify"      },
            ] as const).map(({ icon: Icon, href }, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
              >
                <Link href={href}>
                  <div className="group h-full bg-white/8 hover:bg-white/14 border border-white/10 hover:border-accent/50 rounded-3xl p-7 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-2">{t.services[idx].title}</h3>
                    <p className="text-white/65 text-sm leading-relaxed">{t.services[idx].desc}</p>
                    <div className="mt-5 flex items-center gap-1 text-accent text-sm font-semibold opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      {lang === "ar" ? "اكتشف" : "Explore"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLOSING CTA ─────────────────────────────────────────── */}
      <section className="py-28 px-6 bg-background">
        <div className="container mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-gradient-to-br from-primary/8 via-background to-accent/8 border border-border/60 rounded-[2.5rem] p-14 shadow-lg"
          >
            <Leaf className="w-14 h-14 text-primary mx-auto mb-6 opacity-80" />
            <h2 className="font-display text-4xl md:text-5xl font-bold text-primary mb-4 leading-tight">{t.ctaTitle}</h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto">{t.ctaSub}</p>
            {!user ? (
              <Link href="/register">
                <Button size="lg" className="rounded-full bg-primary text-white hover:bg-primary/90 shadow-gold text-lg px-12 h-14">
                  {t.ctaBtn} <ArrowRight className="ml-2 w-5 h-5 rtl:rotate-180 rtl:ml-0 rtl:mr-2" />
                </Button>
              </Link>
            ) : (
              <Link href="/submit">
                <Button size="lg" className="rounded-full bg-primary text-white hover:bg-primary/90 shadow-gold text-lg px-12 h-14">
                  {t.ctaBtn} <ArrowRight className="ml-2 w-5 h-5 rtl:rotate-180 rtl:ml-0 rtl:mr-2" />
                </Button>
              </Link>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
