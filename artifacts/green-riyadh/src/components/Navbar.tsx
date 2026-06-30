import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Trees, LogOut, Map, LayoutDashboard, Settings, FileText, CheckCircle, BarChart3, Medal, Crown } from "lucide-react";
import { useLogout } from "@workspace/api-client-react";

const i18n = {
  en: {
    home: "Home",
    map: "Map",
    dashboard: "Dashboard",
    leaderboard: "Leaderboard",
    analytics: "Impact",
    badges: "Badges",
    profile: "Profile",
    admin: "Admin",
    verify: "Verify",
    login: "Login",
    register: "Register",
    logout: "Logout",
    toggleLang: "العربية"
  },
  ar: {
    home: "الرئيسية",
    map: "الخريطة",
    dashboard: "لوحة التحكم",
    leaderboard: "المتصدرين",
    analytics: "التأثير",
    badges: "الأوسمة",
    profile: "الملف الشخصي",
    admin: "الإدارة",
    verify: "التحقق",
    login: "تسجيل الدخول",
    register: "حساب جديد",
    logout: "تسجيل الخروج",
    toggleLang: "English"
  }
};

export function Navbar() {
  const { user, lang, setLang, logout } = useAuth();
  const t = i18n[lang];
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
        setLocation("/");
      }
    });
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  const navLinks = [
    { href: "/map", label: t.map, icon: Map },
    { href: "/leaderboard", label: t.leaderboard, icon: Crown },
    { href: "/analytics", label: t.analytics, icon: BarChart3 },
    { href: "/badges", label: t.badges, icon: Medal },
  ];

  return (
    <nav className="border-b border-border bg-card sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl">
            <Trees className="w-6 h-6" />
            <span>Green Riyadh</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href}>
                  <Button variant={location === link.href ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={toggleLang} className="font-medium">
            {t.toggleLang}
          </Button>
          
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant={location.startsWith('/admin') ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <Settings className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.admin}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'verifier' && (
                <Link href="/verify">
                  <Button variant={location.startsWith('/verify') ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <CheckCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.verify}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'citizen' && (
                <Link href="/dashboard">
                  <Button variant={location.startsWith('/dashboard') ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.dashboard}</span>
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="icon" onClick={handleLogout} title={t.logout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">{t.login}</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">{t.register}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
