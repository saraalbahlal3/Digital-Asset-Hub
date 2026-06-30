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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Trees, Users, MapPin, Settings2, Plus, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center gap-3 mb-8 border-b border-border pb-6">
        <Settings2 className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">{t.title}</h1>
          <p className="text-muted-foreground text-sm">System administration and overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-lg text-primary"><Trees className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Planted</p>
              <h3 className="text-2xl font-bold">{summary?.totalTrees.toLocaleString() || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-accent/5 border-accent/20">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-lg text-accent"><Users className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Citizens</p>
              <h3 className="text-2xl font-bold">{summary?.totalCitizens.toLocaleString() || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/5 border-secondary/20">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-secondary/10 rounded-lg text-secondary"><ShieldCheck className="w-8 h-8" /></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
              <h3 className="text-2xl font-bold">{summary?.pendingSubmissions.toLocaleString() || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 border border-border">
          <TabsTrigger value="users" className="px-6">{t.users}</TabsTrigger>
          <TabsTrigger value="districts" className="px-6">{t.districts}</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <div className="flex justify-between items-center bg-card p-4 rounded-lg border border-border shadow-sm">
            <h3 className="font-semibold text-lg flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> User Directory</h3>
            <Select value={roleFilter || "all"} onValueChange={(v) => setRoleFilter(v === "all" ? undefined : v as ListUsersRole)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t.roleFilter} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.allRoles}</SelectItem>
                <SelectItem value="citizen">Citizens</SelectItem>
                <SelectItem value="verifier">Verifiers</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card className="border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left rtl:text-right">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">District</th>
                    <th className="px-4 py-3 font-medium text-center">Trees</th>
                    <th className="px-4 py-3 font-medium text-center">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {usersData?.users.map(u => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{lang === 'ar' ? u.nameAr : u.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          u.role === 'admin' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' : 
                          u.role === 'verifier' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30' : 
                          'bg-green-100 text-green-700 dark:bg-green-900/30'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{lang === 'ar' ? u.districtName : u.districtName}</td>
                      <td className="px-4 py-3 text-center">{u.treesPlanted}</td>
                      <td className="px-4 py-3 text-center font-medium text-accent">{u.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="districts" className="space-y-4">
          <div className="flex justify-between items-center bg-card p-4 rounded-lg border border-border shadow-sm">
            <h3 className="font-semibold text-lg flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> District Management</h3>
            <Dialog open={isLocationModalOpen} onOpenChange={setIsLocationModalOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Plus className="w-4 h-4" /> {t.newLocation}</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{t.createLocationTitle}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onLocationSubmit)} className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="name" render={({field}) => (
                        <FormItem><FormLabel>Name (EN)</FormLabel><FormControl><Input {...field} dir="ltr"/></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="nameAr" render={({field}) => (
                        <FormItem><FormLabel>Name (AR)</FormLabel><FormControl><Input {...field} dir="rtl"/></FormControl></FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="districtId" render={({field}) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select District" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {districts?.map(d => (
                              <SelectItem key={d.id} value={d.id.toString()}>{lang === 'ar' ? d.nameAr : d.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="lat" render={({field}) => (
                        <FormItem><FormLabel>Latitude</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl></FormItem>
                      )} />
                      <FormField control={form.control} name="lng" render={({field}) => (
                        <FormItem><FormLabel>Longitude</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl></FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="capacity" render={({field}) => (
                      <FormItem><FormLabel>Tree Capacity</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                    )} />
                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={createLocationMutation.isPending}>Save Location</Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {districts?.map(d => (
              <Card key={d.id} className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{lang === 'ar' ? d.nameAr : d.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Planted:</span> <span className="font-medium">{d.plantedTrees} / {d.targetTrees}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Active Locations:</span> <span className="font-medium">{d.activeLocations || 0}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Progress:</span> <span className="font-medium text-primary">{d.progressPercent?.toFixed(1)}%</span></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}