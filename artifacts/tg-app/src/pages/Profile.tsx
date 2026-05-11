import { motion } from "framer-motion";
import { useGetMe, useGetMyStats } from "@workspace/api-client-react";
import { Trophy, Flame, Users, ListChecks, Gamepad2, Coins, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export function Profile() {
  const { data: user } = useGetMe();
  const { data: stats } = useGetMyStats();
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (!user?.referralCode) return;
    navigator.clipboard.writeText(user.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statCards = [
    { icon: Coins, label: "Total Points", value: (stats?.totalPoints ?? 0).toLocaleString(), color: "text-primary" },
    { icon: Trophy, label: "Rank", value: `#${stats?.rank ?? "–"}`, color: "text-yellow-400" },
    { icon: Flame, label: "Streak", value: `${stats?.streak ?? 0} days`, color: "text-orange-400" },
    { icon: Users, label: "Referrals", value: stats?.referralCount ?? 0, color: "text-blue-400" },
    { icon: ListChecks, label: "Tasks Done", value: stats?.tasksCompleted ?? 0, color: "text-emerald-400" },
    { icon: Gamepad2, label: "Total Plays", value: stats?.totalGamePlays ?? 0, color: "text-purple-400" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Profile</h1>
      </div>

      {/* User Card */}
      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-5 text-center"
        >
          <div className="flex justify-center mb-3">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="avatar" className="w-20 h-20 rounded-full border-2 border-primary/50 object-cover" />
            ) : (
              <div className="w-20 h-20 rounded-full gold-gradient border-2 border-primary/50 flex items-center justify-center text-background font-black text-3xl">
                {user?.firstName?.[0] ?? "?"}
              </div>
            )}
          </div>
          <h2 className="text-xl font-black text-foreground">
            {user?.firstName} {user?.lastName}
          </h2>
          {user?.username && (
            <p className="text-muted-foreground text-sm">@{user.username}</p>
          )}
          <p className="text-xs text-muted-foreground mt-2">
            Member since {user ? new Date(user.createdAt).toLocaleDateString("en", { month: "long", year: "numeric" }) : "..."}
          </p>

          {/* Referral Code */}
          <div className="mt-4 flex items-center gap-2 bg-muted/30 rounded-xl px-3 py-2">
            <span className="text-xs text-muted-foreground">Ref code:</span>
            <code className="flex-1 text-primary font-mono font-bold text-sm">{user?.referralCode ?? "..."}</code>
            <button onClick={handleCopyCode} className="text-muted-foreground hover:text-primary transition-colors">
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="px-4 mb-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Stats</h2>
        <div className="grid grid-cols-3 gap-2">
          {statCards.map(({ icon: Icon, label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card border border-border rounded-2xl p-3 text-center"
            >
              <Icon size={18} className={`${color} mx-auto mb-1.5`} />
              <p className={`text-base font-black ${color}`}>{value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="px-4 space-y-2">
        {[
          { label: "Withdrawal History", path: "/withdraw" },
          { label: "Referral Center", path: "/referral" },
          { label: "Daily Login", path: "/daily" },
        ].map(({ label, path }) => (
          <button
            key={path}
            onClick={() => setLocation(path)}
            className="w-full bg-card border border-border rounded-xl px-4 py-3 text-left text-sm font-semibold text-foreground flex items-center justify-between active:scale-95 transition-transform"
          >
            {label}
            <span className="text-muted-foreground">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}
