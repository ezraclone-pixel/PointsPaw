import { Router } from "express";
import { db, usersTable, dailyLoginsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

function getStreakReward(streak: number): number {
  if (streak >= 7) return 500;
  if (streak >= 5) return 300;
  if (streak >= 3) return 200;
  return 100;
}

router.get("/daily-login", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  // Get recent logins
  const recentLogins = await db
    .select()
    .from(dailyLoginsTable)
    .where(eq(dailyLoginsTable.userId, userId))
    .orderBy(sql`${dailyLoginsTable.loginDate} DESC`)
    .limit(30);

  // Check if claimed today
  const claimedToday = recentLogins.some((l) => l.loginDate === todayStr);

  // Calculate streak
  let streak = 0;
  for (let i = 0; i < recentLogins.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - (claimedToday ? i : i + 1));
    const loginDate = new Date(recentLogins[i].loginDate);
    if (loginDate.toDateString() === expected.toDateString()) {
      streak++;
    } else {
      break;
    }
  }

  const nextStreak = claimedToday ? streak : streak + 1;
  const nextReward = getStreakReward(nextStreak);

  // Build 7-day history
  const pointsHistory = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const login = recentLogins.find((l) => l.loginDate === dateStr);
    pointsHistory.push({
      date: dateStr,
      points: login?.pointsEarned ?? getStreakReward(7 - i),
      claimed: !!login,
    });
  }

  return res.json({
    claimedToday,
    streak,
    nextReward,
    pointsHistory,
  });
});

router.post("/daily-login", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  // Check already claimed
  const [existing] = await db
    .select()
    .from(dailyLoginsTable)
    .where(and(eq(dailyLoginsTable.userId, userId), eq(dailyLoginsTable.loginDate, todayStr)));

  if (existing) {
    return res.status(400).json({ error: "Already claimed today" });
  }

  // Calculate current streak
  const recentLogins = await db
    .select()
    .from(dailyLoginsTable)
    .where(eq(dailyLoginsTable.userId, userId))
    .orderBy(sql`${dailyLoginsTable.loginDate} DESC`)
    .limit(30);

  let streak = 0;
  for (let i = 0; i < recentLogins.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - (i + 1));
    const loginDate = new Date(recentLogins[i].loginDate);
    if (loginDate.toDateString() === expected.toDateString()) {
      streak++;
    } else {
      break;
    }
  }

  const newStreak = streak + 1;
  const pointsEarned = getStreakReward(newStreak);

  // Record login
  await db.insert(dailyLoginsTable).values({
    userId,
    loginDate: todayStr,
    pointsEarned,
  });

  // Update user points
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const newTotal = (user?.points ?? 0) + pointsEarned;
  await db.update(usersTable).set({ points: newTotal }).where(eq(usersTable.id, userId));

  return res.json({
    pointsEarned,
    newTotal,
    streak: newStreak,
  });
});

export default router;
