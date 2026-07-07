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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trees } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Join the Movement",
    desc: "Create your citizen account and start planting today.",
    name: "Full Name (English)",
    nameAr: "Full Name (Arabic)",
    email: "Email Address",
    password: "Password",
    district: "Your District",
    selectDistrict: "Select a district",
    languagePref: "Preferred Language",
    submit: "Register Account",
    loading: "Creating...",
    hasAccount: "Already have an account?",
    login: "Sign in here",
    regError: "Registration failed. Please check your details.",
  },
  ar: {
    title: "انضم للحملة",
    desc: "أنشئ حسابك وابدأ الزراعة اليوم.",
    name: "الاسم الكامل (بالإنجليزية)",
    nameAr: "الاسم الكامل (بالعربية)",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    district: "الحي",
    selectDistrict: "اختر الحي",
    languagePref: "اللغة المفضلة",
    submit: "إنشاء حساب",
    loading: "جاري الإنشاء...",
    hasAccount: "لديك حساب بالفعل؟",
    login: "سجل دخولك هنا",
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
    defaultValues: { name: "", nameAr: "", email: "", password: "", language: lang },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        login(res.token, res.user);
        setLocation('/dashboard');
      },
      onError: () => {
        toast({ variant: "destructive", title: t.regError });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-stretch bg-background">
      {/* Brand Imagery Side */}
      <div className="hidden lg:flex flex-1 relative bg-primary overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1466692476877-3aa0a14afc24?auto=format&fit=crop&q=80&w=2000" alt="Nature" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-transparent" />
        </div>
        
        <div className="absolute -right-32 -bottom-32 text-[400px] text-white/5 font-arabic select-none pointer-events-none">
          رؤية
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-white max-w-md"
        >
          <Trees className="w-20 h-20 mb-8 text-accent" />
          <h1 className="font-display text-5xl font-bold mb-6 leading-tight">Leave a legacy.</h1>
          <p className="text-xl text-white/80 font-light leading-relaxed">Contribute to Vision 2030 by enriching Riyadh's environment. Your actions today shape the city of tomorrow.</p>
        </motion.div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative overflow-y-auto">
        <div className="absolute top-8 right-8 z-10">
           <Button variant="ghost" size="sm" asChild className="rounded-full">
             <Link href="/">← {lang === 'ar' ? 'الرئيسية' : 'Back to Home'}</Link>
           </Button>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-lg py-12"
        >
          <div className="mb-8 lg:hidden">
            <Trees className="w-12 h-12 mb-4 text-primary" />
          </div>
          
          <h2 className="font-display text-4xl font-bold mb-3">{t.title}</h2>
          <p className="text-muted-foreground text-lg mb-10">{t.desc}</p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.name}</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} dir="ltr" className="h-12 bg-muted/50 border-transparent focus-visible:ring-primary/50 rounded-xl" />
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
                      <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.nameAr}</FormLabel>
                      <FormControl>
                        <Input placeholder="جون دو" {...field} dir="rtl" className="h-12 bg-muted/50 border-transparent focus-visible:ring-primary/50 rounded-xl font-arabic" />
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
                    <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.email}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="citizen@example.com" {...field} dir="ltr" className="h-12 bg-muted/50 border-transparent focus-visible:ring-primary/50 rounded-xl" />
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
                    <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.password}</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} dir="ltr" className="h-12 bg-muted/50 border-transparent focus-visible:ring-primary/50 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="districtId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.district}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-muted/50 border-transparent focus:ring-primary/50 rounded-xl">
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
                      <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.languagePref}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-muted/50 border-transparent focus:ring-primary/50 rounded-xl">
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

              <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-gold mt-6 font-medium" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? t.loading : t.submit}
              </Button>
            </form>
          </Form>
          
          <div className="mt-8 text-center text-muted-foreground">
            {t.hasAccount}{" "}
            <Link href="/login" className="text-primary hover:text-accent font-semibold transition-colors underline underline-offset-4">
              {t.login}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
