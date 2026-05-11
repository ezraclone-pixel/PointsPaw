import { motion, AnimatePresence } from "framer-motion";
import { useGetDailyLoginStatus, useClaimDailyLogin, getGetDailyLoginStatusQueryKey, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Flame, Gift, CheckCircle2, Coins } from "lucide-react";
import { useState } from "react";

export function DailyLogin() {
  const queryClient = useQueryClient();
  const { data: status, isLoading } = useGetDailyLoginStatus();
  const claim = useClaimDailyLogin();
  const [claimed, setClaimed] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState<number | null>(null);

  const handleClaim = () => {
    claim.mutate(undefined, {
      onSuccess: (result) => {
        setClaimed(true);
        setEarnedPoints(result.pointsEarned);
        queryClient.invalidateQueries({ queryKey: getGetDailyLoginStatusQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
      },
    });
  };

  const canClaim = status && !status.claimedToday && !claimed;
  const alreadyClaimed = status?.claimedToday || claimed;

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Daily Login</h1>
        <p className="text-muted-foreground text-sm">Log in every day to build your streak</p>
      </div>

      {/* Streak Banner */}
      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-orange-900/40 to-amber-900/40 border border-amber-500/30 rounded-2xl p-5 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Flame size={24} className="text-orange-400" />
            <p className="text-3xl font-black text-foreground">{status?.streak ?? 0}</p>
            <p className="text-sm text-muted-foreground font-medium">day streak</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Next reward: <span className="text-primary font-bold">{status?.nextReward ?? 100} pts</span>
          </p>
        </motion.div>
      </div>

      {/* 7-Day Calendar */}
      <div className="px-4 mb-6">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">This Week</h2>
        <div className="grid grid-cols-7 gap-1.5">
          {status?.pointsHistory?.map((day, i) => {
            const date = new Date(day.date);
            const dayName = date.toLocaleDateString("en", { weekday: "short" });
            const isToday = day.date === new Date().toISOString().split("T")[0];
            return (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl ${
                  day.claimed
                    ? "bg-primary/20 border border-primary/40"
                    : isToday
                    ? "bg-card border-2 border-primary border-dashed"
                    : "bg-card border border-border opacity-50"
                }`}
              >
                <span className="text-[10px] text-muted-foreground font-medium">{dayName}</span>
                {day.claimed ? (
                  <CheckCircle2 size={16} className="text-primary" />
                ) : (
                  <Coins size={16} className={isToday ? "text-primary" : "text-muted-foreground"} />
                )}
                <span className={`text-[10px] font-bold ${day.claimed ? "gold-text" : "text-muted-foreground"}`}>
                  {day.points}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Claim Button */}
      <div className="px-4 flex-1 flex flex-col items-center justify-center gap-4">
        <AnimatePresence mode="wait">
          {earnedPoints && (
            <motion.div
              key="earned"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <p className="text-5xl font-black gold-text">+{earnedPoints}</p>
              <p className="text-muted-foreground mt-1">Points Earned!</p>
            </motion.div>
          )}
        </AnimatePresence>

        {alreadyClaimed ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <CheckCircle2 size={40} className="text-primary" />
            </div>
            <p className="text-foreground font-bold">Claimed Today!</p>
            <p className="text-muted-foreground text-sm">Come back tomorrow for more</p>
          </div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            onClick={handleClaim}
            disabled={claim.isPending}
            className="gold-gradient text-background font-bold px-10 py-4 rounded-full text-lg shadow-lg glow-gold disabled:opacity-50 flex items-center gap-2"
          >
            <Gift size={22} />
            {claim.isPending ? "Claiming..." : "Claim Daily Reward"}
          </motion.button>
        )}
      </div>
    </div>
  );
}
