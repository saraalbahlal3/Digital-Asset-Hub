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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
        // Force refresh user in context by calling login with existing token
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
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold">{t.title}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 flex flex-col items-center">
          <Card className="w-full">
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <Avatar className="w-32 h-32 border-4 border-muted mb-4 shadow-sm">
                <AvatarImage src={watchAvatarUrl || user?.avatarUrl || ''} />
                <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                  {getInitials(lang === 'ar' ? form.watch("nameAr") : form.watch("name"))}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{lang === 'ar' ? user?.nameAr : user?.name}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
              
              <div className="w-full mt-6 space-y-2 text-sm text-left rtl:text-right">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Role</span>
                  <span className="font-medium capitalize">{user?.role}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="font-medium">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t.desc}</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t.name}</FormLabel>
                          <FormControl>
                            <Input {...field} dir="ltr" />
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
                          <FormLabel>{t.nameAr}</FormLabel>
                          <FormControl>
                            <Input {...field} dir="rtl" />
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
                        <FormLabel className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {t.avatar}
                        </FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://..." {...field} dir="ltr" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="districtId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t.district}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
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
                          <FormLabel>{t.languagePref}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="ar">العربية</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? t.loading : t.submit}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}