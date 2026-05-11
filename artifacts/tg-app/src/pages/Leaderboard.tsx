import { motion } from "framer-motion";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { Trophy, Medal, Coins } from "lucide-react";

const rankColors = ["text-yellow-400", "text-slate-300", "text-amber-600"];
const rankBg = ["bg-yellow-400/10 border-yellow-400/30", "bg-slate-400/10 border-slate-400/30", "bg-amber-600/10 border-amber-600/30"];

export function Leaderboard() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Leaderboard</h1>
        <p className="text-muted-foreground text-sm">Top earners in PointsPaw</p>
      </div>

      {/* My Rank */}
      {leaderboard && (
        <div className="px-4 mb-4">
          <div className="bg-card border border-primary/30 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center font-black text-background">
              {leaderboard.myRank}
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">Your Rank</p>
              <p className="text-xs text-muted-foreground">Keep earning to climb higher!</p>
            </div>
            <div className="flex items-center gap-1">
              <Coins size={14} className="text-primary" />
              <span className="font-bold gold-text">{leaderboard.myPoints.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="px-4 space-y-2">
        {isLoading && Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-3 animate-pulse flex gap-3">
            <div className="w-10 h-10 rounded-full bg-muted" />
            <div className="flex-1">
              <div className="h-4 bg-muted rounded w-1/3 mb-2" />
              <div className="h-3 bg-muted rounded w-1/4" />
            </div>
          </div>
        ))}

        {leaderboard?.entries?.map((entry, i) => (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`rounded-xl p-3 flex items-center gap-3 border ${
              entry.isCurrentUser
                ? "bg-primary/10 border-primary/30"
                : i < 3
                ? rankBg[i]
                : "bg-card border-border"
            }`}
          >
            <div className={`w-8 text-center font-black text-lg ${i < 3 ? rankColors[i] : "text-muted-foreground"}`}>
              {i < 3 ? (
                <Medal size={22} className={`${rankColors[i]} mx-auto`} />
              ) : (
                entry.rank
              )}
            </div>
            <div className="w-9 h-9 rounded-full bg-muted flex-shrink-0 overflow-hidden">
              {entry.photoUrl ? (
                <img src={entry.photoUrl} alt={entry.firstName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {entry.firstName[0]}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-bold truncate ${entry.isCurrentUser ? "text-primary" : "text-foreground"}`}>
                {entry.firstName}
                {entry.isCurrentUser && <span className="text-xs font-medium ml-1 text-muted-foreground">(You)</span>}
              </p>
              {entry.username && <p className="text-xs text-muted-foreground">@{entry.username}</p>}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Coins size={13} className="text-primary" />
              <span className={`text-sm font-bold ${i < 3 ? rankColors[i] : "gold-text"}`}>
                {entry.points.toLocaleString()}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
