import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Coins } from "lucide-react";

interface PointsBadgeProps {
  points: number;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

export function PointsBadge({ points, size = "md", showIcon = true }: PointsBadgeProps) {
  const [prevPoints, setPrevPoints] = useState(points);
  const [floaters, setFloaters] = useState<{ id: number; diff: number }[]>([]);

  useEffect(() => {
    if (points !== prevPoints && prevPoints !== undefined) {
      const diff = points - prevPoints;
      if (diff > 0) {
        const id = Date.now();
        setFloaters((f) => [...f, { id, diff }]);
        setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1200);
      }
    }
    setPrevPoints(points);
  }, [points]);

  const sizeClass = {
    sm: "text-sm",
    md: "text-xl",
    lg: "text-4xl font-black",
  }[size];

  return (
    <div className="relative inline-flex items-center gap-1.5">
      {showIcon && <Coins size={size === "lg" ? 28 : size === "md" ? 20 : 14} className="text-primary" />}
      <span className={`gold-text font-bold ${sizeClass}`}>
        {points.toLocaleString()}
      </span>
      <AnimatePresence>
        {floaters.map(({ id, diff }) => (
          <motion.div
            key={id}
            initial={{ opacity: 1, y: 0, x: 10 }}
            animate={{ opacity: 0, y: -40, x: 20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute top-0 right-0 text-primary font-bold text-sm pointer-events-none"
          >
            +{diff}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
