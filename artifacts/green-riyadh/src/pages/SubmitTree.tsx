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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trees, Upload, MapPin, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const i18n = {
  en: {
    title: "Record Your Planting",
    desc: "Every tree counts. Submit your planted tree to earn points and help reach our 10M goal.",
    district: "District",
    selectDistrict: "Select a district",
    location: "Planting Location",
    selectLocation: "Select an approved location",
    photoUrl: "Photo URL",
    photoDesc: "Upload a photo to an image host and paste the URL here. Must clearly show the planted tree.",
    notes: "Notes (Optional)",
    notesPlaceholder: "e.g. Type of tree, soil conditions, etc.",
    submit: "Submit Verification Request",
    loading: "Submitting...",
    success: "Tree submitted successfully! Waiting for verification.",
    error: "Failed to submit tree. Please try again.",
    noLocations: "No approved locations in this district.",
  },
  ar: {
    title: "سجل زراعتك",
    desc: "كل شجرة تهم. سجل شجرتك المزروعة لكسب النقاط والمساعدة في الوصول إلى هدف 10 ملايين.",
    district: "الحي",
    selectDistrict: "اختر الحي",
    location: "موقع الزراعة",
    selectLocation: "اختر موقعاً معتمداً",
    photoUrl: "رابط الصورة",
    photoDesc: "ارفع صورة إلى مضيف صور والصق الرابط هنا. يجب أن تظهر الشجرة المزروعة بوضوح.",
    notes: "ملاحظات (اختياري)",
    notesPlaceholder: "مثال: نوع الشجرة، حالة التربة، الخ.",
    submit: "تقديم طلب التحقق",
    loading: "جاري التقديم...",
    success: "تم تقديم الشجرة بنجاح! في انتظار التحقق.",
    error: "فشل تقديم الشجرة. يرجى المحاولة مرة أخرى.",
    noLocations: "لا توجد مواقع معتمدة في هذا الحي.",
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
  
  // Get locationId + districtId from URL search params if coming from map
  const searchParams = new URLSearchParams(window.location.search);
  const prefillLocationId = searchParams.get('locationId');
  const prefillDistrictId = searchParams.get('districtId');

  // Initialise district from URL param first, then fall back to user's home district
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

  // Reset location selection when district changes manually (not from URL prefill)
  useEffect(() => {
    if (!prefillLocationId) {
      form.setValue('locationId', undefined as any);
    }
  }, [selectedDistrict]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    submitMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({
          title: t.success,
          variant: "default",
        });
        setLocation('/dashboard');
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: t.error,
        });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card className="shadow-lg border-border">
        <CardHeader className="bg-primary/5 pb-8 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Trees className="w-8 h-8 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">{t.title}</CardTitle>
              <CardDescription className="text-base mt-1">{t.desc}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="bg-muted/30 p-6 rounded-lg border border-border space-y-6">
                <h3 className="font-semibold flex items-center gap-2 text-lg">
                  <MapPin className="w-5 h-5 text-primary" />
                  Where did you plant?
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">{t.district}</label>
                    <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                      <SelectTrigger>
                        <SelectValue placeholder={t.selectDistrict} />
                      </SelectTrigger>
                      <SelectContent>
                        {districts?.map(d => (
                          <SelectItem key={d.id} value={d.id.toString()}>
                            {lang === 'ar' ? d.nameAr : d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <FormField
                    control={form.control}
                    name="locationId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.location}</FormLabel>
                        <Select 
                          onValueChange={field.onChange}
                          value={field.value?.toString() ?? ""}
                          disabled={!selectedDistrict || loadingLocations}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={
                                !selectedDistrict ? t.selectDistrict : 
                                loadingLocations ? "Loading..." : 
                                t.selectLocation
                              } />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {locations?.length === 0 ? (
                              <SelectItem value="none" disabled>{t.noLocations}</SelectItem>
                            ) : (
                              locations?.map(l => (
                                <SelectItem key={l.id} value={l.id.toString()}>
                                  {lang === 'ar' ? l.nameAr : l.name} 
                                  <span className="text-muted-foreground ml-2 text-xs">
                                    ({l.treesPlanted}/{l.capacity})
                                  </span>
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
                <FormField
                  control={form.control}
                  name="photoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-primary" />
                        {t.photoUrl}
                      </FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://example.com/tree-photo.jpg" {...field} dir="ltr" />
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
                      <FormLabel>{t.notes}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder={t.notesPlaceholder} 
                          className="min-h-[100px] resize-y" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" size="lg" className="w-full text-lg h-14" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? t.loading : t.submit}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}