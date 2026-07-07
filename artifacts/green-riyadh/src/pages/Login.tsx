import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLogin } from "@workspace/api-client-react";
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
import { Trees } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Welcome Back",
    desc: "Login to your Green Riyadh account to track your impact.",
    email: "Email Address",
    password: "Password",
    submit: "Sign In",
    loading: "Authenticating...",
    noAccount: "Don't have an account?",
    register: "Join the movement",
    loginError: "Invalid email or password",
  },
  ar: {
    title: "مرحباً بعودتك",
    desc: "سجل دخولك لحساب الرياض الخضراء لتتبع تأثيرك.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "تسجيل الدخول",
    loading: "جاري التحقق...",
    noAccount: "ليس لديك حساب؟",
    register: "انضم للحملة",
    loginError: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  }
};

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export default function Login() {
  const { lang, login } = useAuth();
  const t = i18n[lang];
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    loginMutation.mutate({ data: values }, {
      onSuccess: (res) => {
        login(res.token, res.user);
        if (res.user.role === 'admin') setLocation('/admin');
        else if (res.user.role === 'verifier') setLocation('/verify');
        else setLocation('/dashboard');
      },
      onError: () => {
        toast({ variant: "destructive", title: t.loginError });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-stretch bg-background">
      {/* Brand Imagery Side */}
      <div className="hidden lg:flex flex-1 relative bg-primary overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=2000" alt="Nature" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-transparent" />
        </div>
        
        {/* Large abstract Arabic calligraphy / decorative element */}
        <div className="absolute -right-32 -bottom-32 text-[400px] text-white/5 font-arabic select-none pointer-events-none">
          رياض
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-white max-w-md"
        >
          <Trees className="w-20 h-20 mb-8 text-accent" />
          <h1 className="font-display text-5xl font-bold mb-6 leading-tight">10 Million Trees by 2030.</h1>
          <p className="text-xl text-white/80 font-light leading-relaxed">Join the mission to transform Riyadh into a green oasis. Every tree planted is a step towards a sustainable future.</p>
        </motion.div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative">
        <div className="absolute top-8 right-8">
           <Button variant="ghost" size="sm" asChild className="rounded-full">
             <Link href="/">← {lang === 'ar' ? 'الرئيسية' : 'Back to Home'}</Link>
           </Button>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 lg:hidden">
            <Trees className="w-12 h-12 mb-4 text-primary" />
          </div>
          
          <h2 className="font-display text-4xl font-bold mb-3">{t.title}</h2>
          <p className="text-muted-foreground text-lg mb-10">{t.desc}</p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 uppercase tracking-wide text-xs font-semibold">{t.email}</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="citizen@example.com" 
                        {...field} 
                        dir="ltr" 
                        className="h-14 bg-muted/50 border-transparent focus-visible:ring-primary/50 focus-visible:bg-transparent rounded-xl text-lg px-4 transition-all"
                      />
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
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field} 
                        dir="ltr"
                        className="h-14 bg-muted/50 border-transparent focus-visible:ring-primary/50 focus-visible:bg-transparent rounded-xl text-lg px-4 transition-all"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-gold mt-4 font-medium" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? t.loading : t.submit}
              </Button>
            </form>
          </Form>
          
          <div className="mt-10 text-center text-muted-foreground">
            {t.noAccount}{" "}
            <Link href="/register" className="text-primary hover:text-accent font-semibold transition-colors underline underline-offset-4">
              {t.register}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
