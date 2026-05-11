import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetGameStatus, useRecordGamePlay, getGetGameStatusQueryKey, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Coins, Zap, Star } from "lucide-react";

interface Sparkle {
  id: number;
  x: number;
  y: number;
}

export function Game() {
  const queryClient = useQueryClient();
  const { data: gameStatus, isLoading } = useGetGameStatus();
  const recordPlay = useRecordGamePlay();

  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const [tapCount, setTapCount] = useState(0);
  const [lastResult, setLastResult] = useState<{ points: number } | null>(null);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });

  const moveTarget = useCallback(() => {
    setTargetPos({
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
    });
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (timeLeft <= 0) {
      setIsPlaying(false);
      // Submit score
      recordPlay.mutate(
        { data: { score } },
        {
          onSuccess: (result) => {
            setLastResult({ points: result.pointsEarned });
            queryClient.invalidateQueries({ queryKey: getGetGameStatusQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          },
        },
      );
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, timeLeft, score]);

  const handleTap = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isPlaying) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setScore((s) => s + 1);
    setTapCount((t) => t + 1);
    moveTarget();

    const id = Date.now() + Math.random();
    setSparkles((prev) => [...prev, { id, x: clientX - rect.left, y: clientY - rect.top }]);
    setTimeout(() => setSparkles((prev) => prev.filter((s) => s.id !== id)), 600);

    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
  }, [isPlaying, moveTarget]);

  const startGame = () => {
    if (gameStatus && gameStatus.playsRemaining <= 0) return;
    setScore(0);
    setTimeLeft(15);
    setLastResult(null);
    setIsPlaying(true);
    moveTarget();
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("medium");
  };

  // Only treat as 0 when we have confirmed data; default to max while loading
  const maxPlays = gameStatus?.maxPlays ?? 5;
  const playsRemaining = gameStatus !== undefined ? gameStatus.playsRemaining : maxPlays;
  const outOfPlays = gameStatus !== undefined && playsRemaining <= 0;

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-black text-foreground">Tap Game</h1>
        <p className="text-muted-foreground text-sm">Tap the target as fast as you can!</p>
      </div>

      {/* Status */}
      <div className="px-4 mb-4">
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Plays Today</p>
            <p className="text-lg font-bold text-foreground">{gameStatus?.playsToday ?? 0} / {maxPlays}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Earned Today</p>
            <p className="text-lg font-bold gold-text">{gameStatus?.totalPointsToday ?? 0} pts</p>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: maxPlays }).map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < playsRemaining ? "bg-primary" : "bg-muted"}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Game Arena */}
      <div className="flex-1 px-4">
        <div
          className="relative w-full bg-card border border-border rounded-3xl overflow-hidden"
          style={{ height: 360 }}
          onClick={handleTap}
          onTouchStart={handleTap}
        >
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-5">
            {Array.from({ length: 20 }).map((_, i) => (
              <Star key={i} size={16} className="absolute text-primary" style={{ left: `${(i * 17) % 100}%`, top: `${(i * 23) % 100}%` }} />
            ))}
          </div>

          {isPlaying ? (
            <>
              {/* Timer & Score */}
              <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
                <div className="bg-background/80 rounded-full px-3 py-1 flex items-center gap-1">
                  <Zap size={14} className="text-primary" />
                  <span className="text-sm font-bold text-foreground">{timeLeft}s</span>
                </div>
                <div className="bg-background/80 rounded-full px-3 py-1 flex items-center gap-1">
                  <Coins size={14} className="text-primary" />
                  <span className="text-sm font-bold gold-text">{score}</span>
                </div>
              </div>

              {/* Target */}
              <motion.div
                animate={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 gold-gradient rounded-full flex items-center justify-center shadow-lg glow-gold cursor-pointer z-20"
                style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
              >
                <Coins size={28} className="text-background" />
              </motion.div>

              {/* Sparkles */}
              <AnimatePresence>
                {sparkles.map(({ id, x, y }) => (
                  <motion.div
                    key={id}
                    initial={{ opacity: 1, scale: 1, x, y }}
                    animate={{ opacity: 0, scale: 2, y: y - 40 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute pointer-events-none text-primary font-bold text-sm"
                  >
                    +1
                  </motion.div>
                ))}
              </AnimatePresence>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              {lastResult ? (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center"
                >
                  <p className="text-4xl font-black gold-text">+{lastResult.points}</p>
                  <p className="text-foreground font-bold mt-1">Points Earned!</p>
                  <p className="text-muted-foreground text-sm mt-1">Score: {score} taps</p>
                </motion.div>
              ) : (
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-24 h-24 gold-gradient rounded-full flex items-center justify-center glow-gold"
                >
                  <Coins size={48} className="text-background" />
                </motion.div>
              )}

              {!outOfPlays ? (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={startGame}
                  className="gold-gradient text-background font-bold px-8 py-3 rounded-full text-base shadow-lg"
                >
                  {lastResult ? "Play Again" : "Start Game"}
                </motion.button>
              ) : (
                <div className="text-center">
                  <p className="text-muted-foreground font-medium">No plays remaining today</p>
                  <p className="text-xs text-muted-foreground mt-1">Come back tomorrow!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
