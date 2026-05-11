import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { BottomNav } from "@/components/BottomNav";
import { Home } from "@/pages/Home";
import { Game } from "@/pages/Game";
import { Tasks } from "@/pages/Tasks";
import { DailyLogin } from "@/pages/DailyLogin";
import { Referral } from "@/pages/Referral";
import { Leaderboard } from "@/pages/Leaderboard";
import { Withdraw } from "@/pages/Withdraw";
import { Profile } from "@/pages/Profile";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function TelegramInit() {
  useEffect(() => {
    try {
      window.Telegram?.WebApp?.expand?.();
      window.Telegram?.WebApp?.ready?.();
    } catch {
      // ignore
    }
  }, []);
  return null;
}

function AppRoutes() {
  return (
    <div className="max-w-md mx-auto relative">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/game" component={Game} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/daily" component={DailyLogin} />
        <Route path="/referral" component={Referral} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/withdraw" component={Withdraw} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <TelegramInit />
            <AppRoutes />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
