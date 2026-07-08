import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { User, setAuthTokenGetter } from '@workspace/api-client-react';
import { useGetMe } from '@workspace/api-client-react';

// Wire up the auth token getter once at module load so every API hook
// automatically sends `Authorization: Bearer <token>`.
setAuthTokenGetter(() => localStorage.getItem('token'));

type Language = 'en' | 'ar';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [lang, setLangState] = useState<Language>('en');
  const [isInitializing, setIsInitializing] = useState(true);
  const queryClient = useQueryClient();

  // Initialize lang from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem('green_riyadh_lang') as Language;
    if (savedLang === 'en' || savedLang === 'ar') {
      setLangState(savedLang);
      document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('green_riyadh_lang', newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  const { data, isLoading, error } = useGetMe({
    query: {
      retry: false,
    }
  });

  useEffect(() => {
    if (!isLoading) {
      if (data) {
        setUser(data);
        if (data.language && data.language !== lang) {
            setLang(data.language);
        }
      }
      setIsInitializing(false);
    }
  }, [data, isLoading, error]);

  const login = (tok: string, newUser: User) => {
    localStorage.setItem('token', tok);
    setToken(tok);
    setUser(newUser);
    if (newUser.language) {
      setLang(newUser.language);
    }
    // Flush the React Query cache so every hook re-fetches with the new token.
    queryClient.invalidateQueries();
  };

  const logoutAction = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    // Don't replace the getter — it already reads from localStorage dynamically,
    // so removing the item is sufficient. Replacing with () => null would break
    // any subsequent login in the same session.
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading: isInitializing || isLoading, login, logout: logoutAction, lang, setLang }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
