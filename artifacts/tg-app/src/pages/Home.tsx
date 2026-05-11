import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useGetMe, useGetMyStats } from "@workspace/api-client-react";
import { PointsBadge } from "@/components/PointsBadge";
import { Gamepad2, ListChecks, Users, Calendar, ArrowRight, Flame, Trophy } from "lucide-react";

export function Home() {
  const { data: user } = useGetMe();
  const { data: stats } = useGetMyStats();
  const [, setLocation] = useLocation();

  const quickActions = [
    { icon: Gamepad2, label: "Play Game", sub: "Earn up to 150 pts", path: "/game", color: "from-purple-600 to-purple-800" },
    { icon: Calendar, label: "Daily Login", sub: "Claim streak reward", path: "/daily", color: "from-amber-600 to-orange-700" },
    { icon: ListChecks, label: "Tasks", sub: "Complete & earn", path: "/tasks", color: "from-emerald-600 to-teal-700" },
    { icon: Users, label: "Invite Friends", sub: "+500 pts per friend", path: "/referral", color: "from-blue-600 to-indigo-700" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="relative overflow-hidden px-4 pt-6 pb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/40 to-transparent" />
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -top-10 -left-10 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl" />

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <p className="text-muted-foreground text-sm font-medium">Welcome back,</p>
              <h1 className="text-xl font-bold text-foreground">{user?.firstName ?? "..."}</h1>
            </div>
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="avatar" className="w-12 h-12 rounded-full border-2 border-primary/50 object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-full border-2 border-primary/50 gold-gradient flex items-center justify-center text-background font-bold text-lg">
                {user?.firstName?.[0] ?? "?"}
              </div>
            )}
          </motion.div>

          {/* Points Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-5 glow-gold"
          >
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">Total Points</p>
            <PointsBadge points={user?.points ?? 0} size="lg" />
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
              {stats && (
                <>
                  <div className="flex items-center gap-1.5">
                    <Flame size={14} className="text-orange-400" />
                    <span className="text-xs text-muted-foreground">{stats.streak} day streak</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Trophy size={14} className="text-primary" />
                    <span className="text-xs text-muted-foreground">Rank #{stats.rank}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-blue-400" />
                    <span className="text-xs text-muted-foreground">{stats.referralCount} referrals</span>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Earn Points</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map(({ icon: Icon, label, sub, path, color }, i) => (
            <motion.button
              key={path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
              onClick={() => setLocation(path)}
              className="bg-card border border-border rounded-2xl p-4 text-left active:scale-95 transition-transform"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                <Icon size={20} className="text-white" />
              </div>
              <p className="text-sm font-bold text-foreground leading-tight">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </motion.button>
          ))}
        </div>

        {/* Withdraw CTA */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => setLocation("/withdraw")}
          className="w-full mt-3 bg-card border border-border rounded-2xl p-4 flex items-center justify-between active:scale-95 transition-transform"
        >
          <div>
            <p className="text-sm font-bold text-foreground">Withdraw Points</p>
            <p className="text-xs text-muted-foreground">KPay, WavePay, CBPay, USDT</p>
          </div>
          <ArrowRight size={18} className="text-primary" />
        </motion.button>
      </div>
    </div>
  );
}
