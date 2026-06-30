import { useAuth } from "@/contexts/AuthContext";
import { useGetAnalyticsSummary, useGetQuarterlyAnalytics, useGetDistrictAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Trees, Users, Leaf, Target, Factory } from "lucide-react";

const i18n = {
  en: {
    title: "City Impact",
    desc: "Tracking our progress towards a sustainable Riyadh",
    totalTrees: "Total Trees Planted",
    target: "10M Target",
    citizens: "Active Citizens",
    co2: "CO₂ Absorbed (Tons)",
    quarterlyProgress: "Quarterly Planting Progress",
    districtBreakdown: "District Breakdown",
    district: "District",
    planted: "Planted",
    progress: "Progress",
    topContributor: "Top Contributor",
  },
  ar: {
    title: "تأثير المدينة",
    desc: "تتبع تقدمنا نحو رياض مستدامة",
    totalTrees: "إجمالي الأشجار المزروعة",
    target: "هدف 10 ملايين",
    citizens: "مواطنون نشطون",
    co2: "ثاني أكسيد الكربون الممتص (طن)",
    quarterlyProgress: "تقدم الزراعة الربع سنوي",
    districtBreakdown: "تفصيل الأحياء",
    district: "الحي",
    planted: "تمت زراعتها",
    progress: "التقدم",
    topContributor: "أبرز مساهم",
  }
};

export default function Analytics() {
  const { lang } = useAuth();
  const t = i18n[lang];

  const { data: summary } = useGetAnalyticsSummary();
  const { data: quarterly } = useGetQuarterlyAnalytics();
  const { data: districts } = useGetDistrictAnalytics();

  const progressPercent = summary ? (summary.totalTrees / summary.targetTrees) * 100 : 0;

  // Format data for Recharts
  const chartData = quarterly?.map(q => ({
    name: `Q${q.quarter} ${q.year}`,
    trees: q.treesPlanted,
    citizens: q.citizensParticipated
  })) || [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.desc}</p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-primary text-primary-foreground border-none">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <Trees className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm font-medium opacity-80">{t.totalTrees}</p>
            <h2 className="text-3xl font-bold mt-1">{summary?.totalTrees.toLocaleString() || 0}</h2>
            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="flex justify-between text-xs mb-1">
                <span>{progressPercent.toFixed(2)}%</span>
                <span>{summary?.targetTrees.toLocaleString() || '10,000,000'} {t.target}</span>
              </div>
              <Progress value={progressPercent} className="h-1.5 bg-white/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-accent" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{t.citizens}</p>
            <h2 className="text-3xl font-bold mt-1">{summary?.totalCitizens.toLocaleString() || 0}</h2>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-secondary" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">Approved Submissions</p>
            <h2 className="text-3xl font-bold mt-1">{summary?.approvedSubmissions.toLocaleString() || 0}</h2>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-stone-500/10 flex items-center justify-center">
                <Factory className="w-6 h-6 text-stone-500" />
              </div>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{t.co2}</p>
            <h2 className="text-3xl font-bold mt-1">{summary?.co2AbsorbedTons.toLocaleString() || 0}</h2>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>{t.quarterlyProgress}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="trees" name={lang === 'ar' ? "أشجار" : "Trees"} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* District Breakdown */}
        <Card className="col-span-1 border-border">
          <CardHeader>
            <CardTitle>{t.districtBreakdown}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {districts?.slice(0, 5).map(dist => (
                <div key={dist.districtId} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{lang === 'ar' ? dist.districtNameAr : dist.districtName}</span>
                    <span className="text-muted-foreground">{dist.treesPlanted.toLocaleString()} / {dist.targetTrees.toLocaleString()}</span>
                  </div>
                  <Progress value={dist.progressPercent} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{dist.progressPercent.toFixed(1)}% {t.progress}</span>
                    <span>{t.topContributor}: {dist.topContributor || '-'}</span>
                  </div>
                </div>
              ))}
              {districts?.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-lg">
                  No district data available.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}