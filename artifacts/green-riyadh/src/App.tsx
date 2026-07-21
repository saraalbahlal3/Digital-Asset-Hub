import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, Redirect, useLocation } from 'wouter';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';

// Pages
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Map from '@/pages/Map';
import SubmitTree from '@/pages/SubmitTree';
import Leaderboard from '@/pages/Leaderboard';
import Analytics from '@/pages/Analytics';
import Badges from '@/pages/Badges';
import Rewards from '@/pages/Rewards';
import Profile from '@/pages/Profile';
import Admin from '@/pages/Admin';
import Verify from '@/pages/Verify';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Guard components
function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/dashboard" />; // Or specific redirect based on role
  }

  return <Component />;
}

function GuestOnlyRoute({ component: Component }: { component: any }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (user) {
    if (user.role === 'admin') return <Redirect to="/admin" />;
    if (user.role === 'verifier') return <Redirect to="/verify" />;
    return <Redirect to="/dashboard" />;
  }

  return <Component />;
}

function Router() {
  const [location] = useLocation();
  const isHome = location === "/";

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      {/*
        The navbar is fixed. On every page except the full-bleed home hero
        (which is designed to sit under the transparent navbar), offset the
        content by the navbar's real measured height (--navbar-h, published
        by Navbar via ResizeObserver) so nothing ever renders underneath it.
      */}
      <main className="flex-grow" style={isHome ? undefined : { paddingTop: "var(--navbar-h, 96px)" }}>
        <Switch>
          <Route path="/" component={Landing} />
          
          <Route path="/login">
            {() => <GuestOnlyRoute component={Login} />}
          </Route>
          <Route path="/register">
            {() => <GuestOnlyRoute component={Register} />}
          </Route>
          
          {/* Public/Authenticated Routes */}
          <Route path="/map" component={Map} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/badges" component={Badges} />
          <Route path="/rewards" component={Rewards} />

          {/* Protected Routes */}
          <Route path="/dashboard">
            {() => <ProtectedRoute component={Dashboard} allowedRoles={['citizen']} />}
          </Route>
          <Route path="/submit">
            {() => <ProtectedRoute component={SubmitTree} allowedRoles={['citizen']} />}
          </Route>
          <Route path="/profile">
            {() => <ProtectedRoute component={Profile} />}
          </Route>

          {/* Role-restricted Routes */}
          <Route path="/admin">
            {() => <ProtectedRoute component={Admin} allowedRoles={['admin']} />}
          </Route>
          <Route path="/verify">
            {() => <ProtectedRoute component={Verify} allowedRoles={['verifier']} />}
          </Route>

          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;