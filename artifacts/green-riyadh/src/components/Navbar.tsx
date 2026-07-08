import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Map, LayoutDashboard, Settings, CheckCircle, BarChart3, Medal, Crown, Gift } from "lucide-react";
import { useLogout } from "@workspace/api-client-react";
import { Logo } from "./Logo";
import { motion, AnimatePresence } from "framer-motion";

const i18n = {
  en: {
    home: "Home",
    map: "Map",
    dashboard: "Dashboard",
    leaderboard: "Leaderboard",
    analytics: "Impact",
    badges: "Badges",
    rewards: "Rewards",
    profile: "Profile",
    admin: "Admin",
    verify: "Verify",
    login: "Login",
    register: "Register",
    logout: "Logout",
    toggleLang: "ع"
  },
  ar: {
    home: "الرئيسية",
    map: "الخريطة",
    dashboard: "لوحة التحكم",
    leaderboard: "المتصدرين",
    analytics: "التأثير",
    badges: "الأوسمة",
    rewards: "المكافآت",
    profile: "الملف الشخصي",
    admin: "الإدارة",
    verify: "التحقق",
    login: "دخول",
    register: "حساب جديد",
    logout: "خروج",
    toggleLang: "EN"
  }
};

export function Navbar() {
  const { user, lang, setLang, logout } = useAuth();
  const t = i18n[lang];
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    { href: "/badges",  label: t.badges,  icon: Medal },
    { href: "/rewards", label: t.rewards, icon: Gift  },
  ];

  const isHome = location === "/";
  const transparentAllowed = isHome && !user;
  const lightMode = transparentAllowed && !scrolled;

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || !transparentAllowed
          ? "bg-background/80 backdrop-blur-xl border-b border-border/50 py-3 shadow-sm" 
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/">
            <div className="cursor-pointer transition-transform hover:scale-105">
              <Logo light={lightMode} />
            </div>
          </Link>
          
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.startsWith(link.href);
              return (
                <Link key={link.href} href={link.href}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={`gap-2 rounded-full transition-all duration-300 ${
                      isActive 
                        ? "bg-primary/10 text-primary font-medium" 
                        : lightMode 
                          ? "text-white/90 hover:text-white hover:bg-white/20" 
                          : "text-foreground/70 hover:text-foreground hover:bg-primary/5"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleLang} 
            className={`font-semibold rounded-full w-10 h-10 p-0 ${lightMode ? "text-white hover:bg-white/20" : ""}`}
          >
            {t.toggleLang}
          </Button>
          
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className={`gap-2 rounded-full ${lightMode ? "text-white hover:bg-white/20" : ""}`}>
                    <Settings className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.admin}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'verifier' && (
                <Link href="/verify">
                  <Button variant="ghost" size="sm" className={`gap-2 rounded-full ${lightMode ? "text-white hover:bg-white/20" : ""}`}>
                    <CheckCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.verify}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'citizen' && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className={`gap-2 rounded-full ${lightMode ? "text-white hover:bg-white/20" : ""}`}>
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.dashboard}</span>
                  </Button>
                </Link>
              )}
              <div className="w-px h-6 bg-border/50 mx-1"></div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout} 
                title={t.logout}
                className={`rounded-full ${lightMode ? "text-white hover:bg-white/20" : ""}`}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" className={`rounded-full ${lightMode ? "text-white hover:bg-white/20" : ""}`}>{t.login}</Button>
              </Link>
              <Link href="/register">
                <Button className="rounded-full shadow-gold hover:shadow-lg transition-all duration-300 bg-accent text-accent-foreground hover:bg-accent/90">{t.register}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
