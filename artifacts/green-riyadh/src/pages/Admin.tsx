import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { 
  useListUsers, 
  useListDistricts, 
  useGetAnalyticsSummary,
  useCreateLocation,
  ListUsersRole
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Trees, Users, MapPin, Settings2, Plus, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Command Center",
    users: "Users",
    districts: "Districts",
    locations: "Locations",
    newLocation: "New Location",
    kpis: "Platform KPIs",
    roleFilter: "Filter by Role",
    allRoles: "All Roles",
    createLocationTitle: "Add Planting Location",
  },
  ar: {
    title: "مركز القيادة",
    users: "المستخدمين",
    districts: "الأحياء",
    locations: "المواقع",
    newLocation: "موقع جديد",
    kpis: "مؤشرات الأداء",
    roleFilter: "تصفية حسب الدور",
    allRoles: "جميع الأدوار",
    createLocationTitle: "إضافة موقع زراعة",
  }
};

const locationSchema = z.object({
  name: z.string().min(2),
  nameAr: z.string().min(2),
  districtId: z.coerce.number().min(1),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  capacity: z.coerce.number().min(1),
});

export default function Admin() {
  const { lang } = useAuth();
  const t = i18n[lang];
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [roleFilter, setRoleFilter] = useState<ListUsersRole | undefined>(undefined);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const { data: summary } = useGetAnalyticsSummary();
  const { data: usersData } = useListUsers({ role: roleFilter, limit: 100 });
  const { data: districts } = useListDistricts();
  const createLocationMutation = useCreateLocation();

  const form = useForm<z.infer<typeof locationSchema>>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: "", nameAr: "", lat: 24.7136, lng: 46.6753, capacity: 100
    }
  });

  const onLocationSubmit = (values: z.infer<typeof locationSchema>) => {
    createLocationMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Location created successfully" });
        setIsLocationModalOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ['/api/districts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/locations'] });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-12 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-7xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 mb-8">
            <Settings2 className="w-12 h-12 text-accent" />
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-2">{t.title}</h1>
              <p className="text-white/80 text-xl font-light">System administration and overview</p>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-7xl -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { icon: Trees, label: "Total Planted", value: summary?.totalTrees, color: "text-primary" },
            { icon: Users, label: "Total Citizens", value: summary?.totalCitizens, color: "text-accent" },
            { icon: ShieldCheck, label: "Pending Review", value: summary?.pendingSubmissions, color: "text-emerald-500" },
          ].map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
              <Card className="rounded-[2rem] border-none shadow-lg bg-card">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className={`w-16 h-16 rounded-2xl bg-muted flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-xs uppercase font-bold text-muted-foreground tracking-wider mb-1">{stat.label}</p>
                    <h3 className="font-display text-4xl font-bold text-foreground">{stat.value?.toLocaleString() || 0}</h3>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="users" className="space-y-8">
          <TabsList className="bg-card shadow-md p-2 border-none rounded-2xl h-16 max-w-sm w-full mx-auto flex">
            <TabsTrigger value="users" className="flex-1 rounded-xl text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold">{t.users}</TabsTrigger>
            <TabsTrigger value="districts" className="flex-1 rounded-xl text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold">{t.districts}</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
              <div className="p-6 md:p-8 flex flex-col sm:flex-row justify-between items-center gap-4 bg-muted/20 border-b border-border/50">
                <h3 className="font-display text-2xl font-bold flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" /> User Directory
                </h3>
                <Select value={roleFilter || "all"} onValueChange={(v) => setRoleFilter(v === "all" ? undefined : v as ListUsersRole)}>
                  <SelectTrigger className="w-[200px] h-12 rounded-xl bg-background border-border">
                    <SelectValue placeholder={t.roleFilter} />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">{t.allRoles}</SelectItem>
                    <SelectItem value="citizen">Citizens</SelectItem>
                    <SelectItem value="verifier">Verifiers</SelectItem>
                    <SelectItem value="admin">Admins</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right">
                  <thead className="bg-muted/30 text-muted-foreground text-xs uppercase tracking-wider font-bold">
                    <tr>
                      <th className="px-8 py-5">Name</th>
                      <th className="px-8 py-5">Email</th>
                      <th className="px-8 py-5">Role</th>
                      <th className="px-8 py-5">District</th>
                      <th className="px-8 py-5 text-center">Trees</th>
                      <th className="px-8 py-5 text-center">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {usersData?.users.map(u => (
                      <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-8 py-4 font-bold text-base">{lang === 'ar' ? u.nameAr : u.name}</td>
                        <td className="px-8 py-4 text-muted-foreground">{u.email}</td>
                        <td className="px-8 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            u.role === 'admin' ? 'bg-rose-100 text-rose-700' : 
                            u.role === 'verifier' ? 'bg-sky-100 text-sky-700' : 
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-8 py-4 text-muted-foreground font-medium">{lang === 'ar' ? u.districtName : u.districtName}</td>
                        <td className="px-8 py-4 text-center font-bold text-lg">{u.treesPlanted}</td>
                        <td className="px-8 py-4 text-center font-bold text-lg text-accent">{u.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="districts">
            <div className="flex justify-between items-center mb-6 px-2">
              <h3 className="font-display text-2xl font-bold flex items-center gap-3">
                <MapPin className="w-6 h-6 text-primary" /> District Management
              </h3>
              <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
                <DialogTrigger asChild>
                  <Button className="h-12 rounded-xl px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-md shadow-primary/20">
                    <Plus className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" /> {t.newLocation}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] rounded-3xl p-8 border-none shadow-2xl">
                  <DialogHeader className="mb-6">
                    <DialogTitle className="font-display text-3xl">{t.createLocationTitle}</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onLocationSubmit)} className="space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <FormField control={form.control} name="name" render={({field}) => (
                          <FormItem><FormLabel className="text-xs uppercase font-bold">Name (EN)</FormLabel><FormControl><Input className="h-12 rounded-xl bg-muted/50" {...field} dir="ltr"/></FormControl></FormItem>
                        )} />
                        <FormField control={form.control} name="nameAr" render={({field}) => (
                          <FormItem><FormLabel className="text-xs uppercase font-bold">Name (AR)</FormLabel><FormControl><Input className="h-12 rounded-xl bg-muted/50 font-arabic" {...field} dir="rtl"/></FormControl></FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="districtId" render={({field}) => (
                        <FormItem>
                          <FormLabel className="text-xs uppercase font-bold">District</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                            <FormControl><SelectTrigger className="h-12 rounded-xl bg-muted/50"><SelectValue placeholder="Select District" /></SelectTrigger></FormControl>
                            <SelectContent className="rounded-xl">
                              {districts?.map(d => (
                                <SelectItem key={d.id} value={d.id.toString()}>{lang === 'ar' ? d.nameAr : d.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-6">
                        <FormField control={form.control} name="lat" render={({field}) => (
                          <FormItem><FormLabel className="text-xs uppercase font-bold">Latitude</FormLabel><FormControl><Input type="number" step="any" className="h-12 rounded-xl bg-muted/50" {...field} /></FormControl></FormItem>
                        )} />
                        <FormField control={form.control} name="lng" render={({field}) => (
                          <FormItem><FormLabel className="text-xs uppercase font-bold">Longitude</FormLabel><FormControl><Input type="number" step="any" className="h-12 rounded-xl bg-muted/50" {...field} /></FormControl></FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="capacity" render={({field}) => (
                        <FormItem><FormLabel className="text-xs uppercase font-bold">Tree Capacity</FormLabel><FormControl><Input type="number" className="h-12 rounded-xl bg-muted/50" {...field} /></FormControl></FormItem>
                      )} />
                      <div className="flex justify-end pt-4">
                        <Button type="submit" className="h-12 rounded-xl px-8 font-bold" disabled={createLocationMutation.isPending}>Save Location</Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {districts?.map((d, idx) => (
                <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                  <Card className="rounded-[2rem] border-none shadow-lg bg-card overflow-hidden">
                    <CardContent className="p-8">
                      <h3 className="font-display text-2xl font-bold mb-6 text-foreground">{lang === 'ar' ? d.nameAr : d.name}</h3>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center bg-muted/40 p-3 rounded-xl">
                          <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Planted</span> 
                          <span className="font-bold text-lg">{d.plantedTrees} <span className="text-sm text-muted-foreground font-medium">/ {d.targetTrees}</span></span>
                        </div>
                        <div className="flex justify-between items-center bg-muted/40 p-3 rounded-xl">
                          <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Active Locations</span> 
                          <span className="font-bold text-lg">{d.activeLocations || 0}</span>
                        </div>
                        <div className="flex justify-between items-center bg-primary/5 p-3 rounded-xl">
                          <span className="text-xs uppercase font-bold text-primary tracking-wider">Progress</span> 
                          <span className="font-bold text-lg text-primary">{d.progressPercent?.toFixed(1)}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
