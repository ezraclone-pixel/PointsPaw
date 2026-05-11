import { useLocation } from "wouter";
import { Home, Gamepad2, ListChecks, Trophy, User } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/game", icon: Gamepad2, label: "Game" },
  { path: "/tasks", icon: ListChecks, label: "Tasks" },
  { path: "/leaderboard", icon: Trophy, label: "Rank" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const [location, setLocation] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      <div className="flex items-center justify-around px-2 py-2 pb-safe">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          return (
            <button
              key={path}
              onClick={() => setLocation(path)}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all active:scale-95"
            >
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 -m-1.5 rounded-xl gold-gradient opacity-20"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  size={22}
                  className={isActive ? "text-primary relative z-10" : "text-muted-foreground"}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
              </div>
              <span
                className={`text-[10px] font-semibold ${isActive ? "text-primary" : "text-muted-foreground"}`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
