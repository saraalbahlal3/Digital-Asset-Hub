import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useRegister, useListDistricts } from "@workspace/api-client-react";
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
import { Trees } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const i18n = {
  en: {
    title: "Join the Movement",
    desc: "Create your Green Riyadh citizen account",
    name: "Full Name (English)",
    nameAr: "Full Name (Arabic)",
    email: "Email",
    password: "Password",
    district: "Your District",
    selectDistrict: "Select a district",
    languagePref: "Preferred Language",
    submit: "Register",
    loading: "Creating account...",
    hasAccount: "Already have an account?",
    login: "Login here",
    regError: "Registration failed. Please check your details.",
  },
  ar: {
    title: "انضم للحملة",
    desc: "أنشئ حساب مواطن في الرياض الخضراء",
    name: "الاسم الكامل (بالإنجليزية)",
    nameAr: "الاسم الكامل (بالعربية)",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    district: "الحي",
    selectDistrict: "اختر الحي",
    languagePref: "اللغة المفضلة",
    submit: "تسجيل",
    loading: "جاري إنشاء الحساب...",
    hasAccount: "لديك حساب بالفعل؟",
    login: "سجل الدخول هنا",
    regError: "فشل التسجيل. يرجى التحقق من بياناتك.",
  }
};

const formSchema = z.object({
  name: z.string().min(2),
  nameAr: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  districtId: z.coerce.number().min(1),
  language: z.enum(["en", "ar"]),
});

export default function Register() {
  const { lang, login } = useAuth();
  const t = i18n[lang];
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegister();
  const { data: districts } = useListDistricts();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      nameAr: "",
      email: "",
      password: "",
      language: lang,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        login(res.token, res.user);
        setLocation('/dashboard');
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: t.regError,
        });
      }
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-muted/30 py-10">
      <Card className="w-full max-w-lg shadow-lg border-border">
        <CardHeader className="text-center pb-2">
          <Trees className="w-12 h-12 mx-auto mb-4 text-primary" />
          <CardTitle className="text-2xl font-bold">{t.title}</CardTitle>
          <CardDescription>{t.desc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.name}</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} dir="ltr" />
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
                        <Input placeholder="جون دو" {...field} dir="rtl" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.email}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="citizen@example.com" {...field} dir="ltr" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.password}</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="********" {...field} dir="ltr" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="districtId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.district}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t.selectDistrict} />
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

              <Button type="submit" className="w-full h-12 text-lg mt-4" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? t.loading : t.submit}
              </Button>
            </form>
          </Form>
          
          <div className="mt-6 text-center text-sm text-muted-foreground">
            {t.hasAccount}{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              {t.login}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}