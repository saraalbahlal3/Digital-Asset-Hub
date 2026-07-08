import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateSubmission, useListLocations, useListDistricts } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Trees, Upload, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Record Planting",
    desc: "Submit your planted tree for verification to earn points.",
    district: "District",
    selectDistrict: "Select a district",
    location: "Planting Location",
    selectLocation: "Select an approved location",
    photoUrl: "Photo URL",
    photoDesc: "Link to a clear photo of the newly planted tree.",
    notes: "Notes (Optional)",
    notesPlaceholder: "e.g. Type of tree, soil conditions",
    submit: "Submit Request",
    loading: "Submitting...",
    success: "Tree submitted successfully! Awaiting verification.",
    error: "Failed to submit tree. Please try again.",
    noLocations: "No approved locations here.",
  },
  ar: {
    title: "سجل زراعتك",
    desc: "أرسل شجرتك المزروعة للتحقق لكسب النقاط.",
    district: "الحي",
    selectDistrict: "اختر الحي",
    location: "موقع الزراعة",
    selectLocation: "اختر موقعاً معتمداً",
    photoUrl: "رابط الصورة",
    photoDesc: "رابط لصورة واضحة للشجرة المزروعة حديثاً.",
    notes: "ملاحظات (اختياري)",
    notesPlaceholder: "مثال: نوع الشجرة، حالة التربة",
    submit: "إرسال الطلب",
    loading: "جاري الإرسال...",
    success: "تم إرسال الشجرة بنجاح! في انتظار التحقق.",
    error: "فشل الإرسال. يرجى المحاولة مرة أخرى.",
    noLocations: "لا توجد مواقع معتمدة هنا.",
  }
};

const formSchema = z.object({
  locationId: z.coerce.number().min(1, "Location is required"),
  photoUrl: z.string().url("Must be a valid URL"),
  notes: z.string().optional(),
});

export default function SubmitTree() {
  const { lang, user } = useAuth();
  const t = i18n[lang];
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const searchParams = new URLSearchParams(window.location.search);
  const prefillLocationId = searchParams.get('locationId');
  const prefillDistrictId = searchParams.get('districtId');

  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    prefillDistrictId || user?.districtId?.toString() || ""
  );

  const { data: districts } = useListDistricts();
  const { data: locations, isLoading: loadingLocations } = useListLocations({
    districtId: selectedDistrict ? parseInt(selectedDistrict) : undefined,
    available: true
  }, { query: { enabled: !!selectedDistrict } });

  const submitMutation = useCreateSubmission();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      locationId: prefillLocationId ? parseInt(prefillLocationId) : undefined,
      photoUrl: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!prefillLocationId) {
      form.setValue('locationId', undefined as any);
    }
  }, [selectedDistrict]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    submitMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: t.success });
        setLocation('/dashboard');
      },
      onError: () => {
        toast({ variant: "destructive", title: t.error });
      }
    });
  };

  return (
    <div className="min-h-[calc(100vh-var(--navbar-h,96px))] flex items-center justify-center p-6 bg-muted/20 pb-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl">
        <Card className="rounded-[2rem] border-none shadow-2xl bg-card overflow-hidden">
          <div className="bg-primary p-10 text-white relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
            <div className="relative z-10 flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 backdrop-blur-sm">
                <Trees className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="font-display text-4xl font-bold mb-2">{t.title}</h1>
                <p className="text-white/80 font-medium">{t.desc}</p>
              </div>
            </div>
          </div>
          
          <CardContent className="p-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="space-y-6">
                  <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-lg">Location Details</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs uppercase font-bold text-muted-foreground">{t.district}</label>
                      <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                        <SelectTrigger className="h-14 rounded-xl bg-muted/50 border-transparent focus:ring-primary/50 text-base">
                          <SelectValue placeholder={t.selectDistrict} />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {districts?.map(d => (
                            <SelectItem key={d.id} value={d.id.toString()}>{lang === 'ar' ? d.nameAr : d.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <FormField
                      control={form.control}
                      name="locationId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.location}</FormLabel>
                          <Select 
                            onValueChange={field.onChange}
                            value={field.value?.toString() ?? ""}
                            disabled={!selectedDistrict || loadingLocations}
                          >
                            <FormControl>
                              <SelectTrigger className="h-14 rounded-xl bg-muted/50 border-transparent focus:ring-primary/50 text-base">
                                <SelectValue placeholder={
                                  !selectedDistrict ? t.selectDistrict : 
                                  loadingLocations ? "Loading..." : 
                                  t.selectLocation
                                } />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              {locations?.length === 0 ? (
                                <SelectItem value="none" disabled>{t.noLocations}</SelectItem>
                              ) : (
                                locations?.map(l => (
                                  <SelectItem key={l.id} value={l.id.toString()}>
                                    {lang === 'ar' ? l.nameAr : l.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                    <Upload className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-lg">Verification Proof</h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="photoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.photoUrl}</FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://example.com/tree-photo.jpg" {...field} dir="ltr" className="h-14 rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base px-4" />
                        </FormControl>
                        <FormDescription>{t.photoDesc}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.notes}</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder={t.notesPlaceholder} 
                            className="min-h-[120px] resize-y rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base p-4" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full h-16 text-xl font-bold rounded-2xl shadow-gold bg-accent text-accent-foreground hover:bg-accent/90" disabled={submitMutation.isPending}>
                  {submitMutation.isPending ? t.loading : t.submit}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
