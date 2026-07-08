import { useAuth } from "@/contexts/AuthContext";
import { useGetAnalyticsSummary, useGetQuarterlyAnalytics, useGetDistrictAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Trees, Users, Leaf, Factory } from "lucide-react";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "City Impact",
    desc: "Measuring our collective contribution to a sustainable Riyadh.",
    totalTrees: "Trees Planted",
    target: "10M Target",
    citizens: "Active Citizens",
    co2: "CO₂ Absorbed (Tons)",
    approved: "Approved Plantings",
    quarterlyProgress: "Quarterly Growth",
    districtBreakdown: "District Leaders",
    progress: "Progress",
  },
  ar: {
    title: "تأثير المدينة",
    desc: "قياس مساهمتنا الجماعية نحو رياض مستدامة.",
    totalTrees: "الأشجار المزروعة",
    target: "هدف 10 ملايين",
    citizens: "مواطنون نشطون",
    co2: "ثاني أكسيد الكربون (طن)",
    approved: "الزراعات المعتمدة",
    quarterlyProgress: "النمو الربع سنوي",
    districtBreakdown: "الأحياء الرائدة",
    progress: "التقدم",
  }
};

export default function Analytics() {
  const { lang } = useAuth();
  const t = i18n[lang];

  const { data: summary } = useGetAnalyticsSummary();
  const { data: quarterly } = useGetQuarterlyAnalytics();
  const { data: districts } = useGetDistrictAnalytics();

  const progressPercent = summary ? (summary.totalTrees / summary.targetTrees) * 100 : 0;

  const areaData = quarterly?.map(q => ({
    name: `Q${q.quarter} ${q.year}`,
    trees: q.treesPlanted,
  })) || [];

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-28 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-6xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
              {t.title}
            </h1>
            <p className="text-white/80 text-xl font-light">{t.desc}</p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-6xl -mt-16 relative z-20 space-y-8">
        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="rounded-[2rem] border-none shadow-lg bg-card overflow-hidden">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
                  <Trees className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.totalTrees}</p>
                <h2 className="font-display text-4xl font-bold text-foreground mb-4">{summary?.totalTrees.toLocaleString() || 0}</h2>
                <div className="relative pt-4 border-t border-border/50">
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-primary">{progressPercent.toFixed(1)}%</span>
                    <span className="text-muted-foreground">{summary?.targetTrees.toLocaleString() || '10M'}</span>
                  </div>
                  <Progress value={progressPercent} className="h-1.5" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {[
            { icon: Users, label: t.citizens, value: summary?.totalCitizens, color: "text-accent", bg: "bg-accent/10" },
            { icon: Leaf, label: t.approved, value: summary?.approvedSubmissions, color: "text-emerald-500", bg: "bg-emerald-500/10" },
            { icon: Factory, label: t.co2, value: summary?.co2AbsorbedTons, color: "text-stone-500", bg: "bg-stone-500/10" },
          ].map((kpi, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + (idx * 0.1) }}>
              <Card className="rounded-[2rem] border-none shadow-lg bg-card h-full">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className={`w-12 h-12 rounded-xl ${kpi.bg} flex items-center justify-center mb-4 ${kpi.color}`}>
                      <kpi.icon className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">{kpi.label}</p>
                  </div>
                  <h2 className="font-display text-4xl font-bold text-foreground mt-4">{kpi.value?.toLocaleString() || 0}</h2>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="h-full">
            <Card className="rounded-[2.5rem] border-none shadow-lg bg-card h-full flex flex-col">
              <CardHeader className="px-8 pt-8 pb-2">
                <CardTitle className="font-display text-2xl">{t.quarterlyProgress}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <div className="h-[300px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTrees" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 600 }} 
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 600 }}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)' }}
                        itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="trees" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorTrees)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* District Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="h-full">
            <Card className="rounded-[2.5rem] border-none shadow-lg bg-card h-full flex flex-col">
              <CardHeader className="px-8 pt-8 pb-2">
                <CardTitle className="font-display text-2xl">{t.districtBreakdown}</CardTitle>
              </CardHeader>
              <CardContent className="p-8 flex-grow">
                <div className="space-y-6">
                  {districts?.slice(0, 5).map((dist, idx) => (
                    <div key={dist.districtId} className="group">
                      <div className="flex justify-between items-end mb-2">
                        <span className="font-bold text-lg">{lang === 'ar' ? dist.districtNameAr : dist.districtName}</span>
                        <span className="text-sm font-bold text-primary">{dist.treesPlanted.toLocaleString()}</span>
                      </div>
                      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: `${dist.progressPercent}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: idx * 0.1 }}
                          className="absolute top-0 left-0 h-full bg-primary rounded-full group-hover:bg-accent transition-colors"
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium uppercase tracking-wider">
                        <span>{dist.progressPercent.toFixed(1)}% {t.progress}</span>
                        <span>{dist.targetTrees.toLocaleString()} Target</span>
                      </div>
                    </div>
                  ))}
                  {(!districts || districts.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                      No district data available yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
