import { useState, useEffect, useLayoutEffect, useRef } from "react";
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

  const navRef = useRef<HTMLElement | null>(null);

  // Measure the real rendered height (it changes with scroll state, language,
  // and viewport) and publish it as a CSS var so page content can offset
  // itself by exactly that amount instead of guessing a fixed padding value.
  // useLayoutEffect (not useEffect) so this runs before the browser paints,
  // avoiding a flash of overlap/gap on first load while the fallback value
  // in App.tsx is still in effect.
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const setVar = () => {
      document.documentElement.style.setProperty("--navbar-h", `${el.offsetHeight}px`);
    };
    setVar();
    const observer = new ResizeObserver(setVar);
    observer.observe(el);
    return () => observer.disconnect();
  }, [scrolled, lang, user]);

  return (
    <motion.nav 
      ref={navRef}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || !transparentAllowed
          ? "bg-background/80 backdrop-blur-xl border-b border-border/50 py-2 shadow-sm" 
          : "bg-transparent py-3"
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/">
            <div className="cursor-pointer transition-transform hover:scale-105">
              <Logo light={lightMode} />
            </div>
          </Link>
          
          <div className="hidden md:flex items-center gap-7 lg:gap-8">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.startsWith(link.href);
              return (
                <Link key={link.href} href={link.href}>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={`gap-2 px-3 rounded-full text-[17px] font-semibold transition-all duration-300 ${
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : lightMode 
                          ? "text-white hover:text-white hover:bg-white/20" 
                          : "text-foreground/80 hover:text-foreground hover:bg-primary/5"
                    }`}
                  >
                    <Icon className="w-[22px] h-[22px]" />
                    <span>{link.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleLang} 
            className={`font-semibold text-[17px] rounded-full w-11 h-11 p-0 ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}
          >
            {t.toggleLang}
          </Button>
          
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className={`gap-2 px-3 rounded-full text-[17px] font-semibold ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}>
                    <Settings className="w-[22px] h-[22px]" />
                    <span className="hidden sm:inline">{t.admin}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'verifier' && (
                <Link href="/verify">
                  <Button variant="ghost" size="sm" className={`gap-2 px-3 rounded-full text-[17px] font-semibold ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}>
                    <CheckCircle className="w-[22px] h-[22px]" />
                    <span className="hidden sm:inline">{t.verify}</span>
                  </Button>
                </Link>
              )}
              {user.role === 'citizen' && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className={`gap-2 px-3 rounded-full text-[17px] font-semibold ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}>
                    <LayoutDashboard className="w-[22px] h-[22px]" />
                    <span className="hidden sm:inline">{t.dashboard}</span>
                  </Button>
                </Link>
              )}
              <div className="w-px h-7 bg-border/50 mx-1"></div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout} 
                title={t.logout}
                className={`rounded-full w-11 h-11 ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}
              >
                <LogOut className="w-[22px] h-[22px]" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" className={`rounded-full text-[17px] font-semibold px-4 ${lightMode ? "text-white hover:bg-white/20" : "text-foreground/80 hover:text-foreground"}`}>{t.login}</Button>
              </Link>
              <Link href="/register">
                <Button className="rounded-full text-[17px] font-semibold px-5 shadow-gold hover:shadow-lg transition-all duration-300 bg-accent text-accent-foreground hover:bg-accent/90">{t.register}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
