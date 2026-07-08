import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useUpdateUser, useListDistricts } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Profile Settings",
    desc: "Manage your Green Riyadh account details",
    name: "Full Name (English)",
    nameAr: "Full Name (Arabic)",
    avatar: "Avatar URL",
    district: "Your District",
    languagePref: "Preferred Language",
    submit: "Save Changes",
    loading: "Saving...",
    success: "Profile updated successfully",
    error: "Failed to update profile",
  },
  ar: {
    title: "إعدادات الحساب",
    desc: "إدارة تفاصيل حسابك في الرياض الخضراء",
    name: "الاسم الكامل (بالإنجليزية)",
    nameAr: "الاسم الكامل (بالعربية)",
    avatar: "رابط الصورة الشخصية",
    district: "الحي",
    languagePref: "اللغة المفضلة",
    submit: "حفظ التغييرات",
    loading: "جاري الحفظ...",
    success: "تم تحديث الملف الشخصي بنجاح",
    error: "فشل في تحديث الملف الشخصي",
  }
};

const formSchema = z.object({
  name: z.string().min(2),
  nameAr: z.string().min(2),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  districtId: z.coerce.number().min(1),
  language: z.enum(["en", "ar"]),
});

export default function Profile() {
  const { lang, user, setLang, login } = useAuth();
  const t = i18n[lang];
  const { toast } = useToast();
  
  const updateMutation = useUpdateUser();
  const { data: districts } = useListDistricts();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name || "",
      nameAr: user?.nameAr || "",
      avatarUrl: user?.avatarUrl || "",
      districtId: user?.districtId || 0,
      language: user?.language || lang,
    },
  });

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?';
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!user?.id) return;
    
    updateMutation.mutate({ 
      id: user.id, 
      data: {
        ...values,
        avatarUrl: values.avatarUrl || undefined
      }
    }, {
      onSuccess: (updatedUser) => {
        toast({ title: t.success });
        if (updatedUser.language !== lang) {
          setLang(updatedUser.language);
        }
        const token = localStorage.getItem('token');
        if (token) login(token, updatedUser);
      },
      onError: () => {
        toast({ variant: "destructive", title: t.error });
      }
    });
  };

  const watchAvatarUrl = form.watch("avatarUrl");

  return (
    <div className="min-h-[calc(100vh-var(--navbar-h,96px))] bg-background pb-20 pt-10">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Settings className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold">{t.title}</h1>
            <p className="text-muted-foreground text-lg">{t.desc}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="md:col-span-1">
            <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
              <div className="h-24 bg-primary opacity-90" />
              <CardContent className="pt-0 flex flex-col items-center text-center px-6 pb-8 relative">
                <Avatar className="w-32 h-32 border-4 border-card shadow-lg -mt-16 mb-4">
                  <AvatarImage src={watchAvatarUrl || user?.avatarUrl || ''} className="object-cover" />
                  <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                    {getInitials(lang === 'ar' ? form.watch("nameAr") : form.watch("name"))}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold font-display">{lang === 'ar' ? user?.nameAr : user?.name}</h2>
                <p className="text-muted-foreground font-medium mb-6">{user?.email}</p>
                
                <div className="w-full space-y-3">
                  <div className="flex justify-between items-center bg-muted/50 p-3 rounded-xl">
                    <span className="text-xs uppercase font-bold text-muted-foreground">Role</span>
                    <span className="font-bold text-primary capitalize">{user?.role}</span>
                  </div>
                  <div className="flex justify-between items-center bg-muted/50 p-3 rounded-xl">
                    <span className="text-xs uppercase font-bold text-muted-foreground">Joined</span>
                    <span className="font-bold">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="md:col-span-2">
            <Card className="rounded-[2rem] border-none shadow-xl bg-card">
              <CardContent className="p-8 md:p-10">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.name}</FormLabel>
                            <FormControl>
                              <Input {...field} dir="ltr" className="h-14 rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="nameAr"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.nameAr}</FormLabel>
                            <FormControl>
                              <Input {...field} dir="rtl" className="h-14 rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base font-arabic" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="avatarUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 text-xs uppercase font-bold text-muted-foreground">
                            <User className="w-4 h-4" />
                            {t.avatar}
                          </FormLabel>
                          <FormControl>
                            <Input type="url" placeholder="https://..." {...field} dir="ltr" className="h-14 rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="districtId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.district}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger className="h-14 rounded-xl bg-muted/50 border-transparent focus:ring-primary/50 text-base">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                {districts?.map(d => (
                                  <SelectItem key={d.id} value={d.id.toString()}>
                                    {lang === 'ar' ? d.nameAr : d.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="language"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase font-bold text-muted-foreground">{t.languagePref}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-14 rounded-xl bg-muted/50 border-transparent focus:ring-primary/50 text-base">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                <SelectItem value="en">English</SelectItem>
                                <SelectItem value="ar">العربية</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="pt-6">
                      <Button type="submit" className="w-full h-14 rounded-xl text-lg font-bold shadow-gold bg-accent text-accent-foreground hover:bg-accent/90" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? t.loading : t.submit}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
