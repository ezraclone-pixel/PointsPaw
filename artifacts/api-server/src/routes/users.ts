import { Router } from "express";
import { db, usersTable, dailyLoginsTable, taskCompletionsTable, gamePlaysTable } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

router.get("/users/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  if (!user) return res.status(401).json({ error: "User not found" });

  return res.json({
    id: user.id,
    telegramId: user.telegramId,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    photoUrl: user.photoUrl,
    points: user.points,
    referralCode: user.referralCode,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/users/me/stats", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(401).json({ error: "User not found" });

  // Get rank
  const rankResult = await db
    .select({ cnt: count() })
    .from(usersTable)
    .where(sql`${usersTable.points} > ${user.points}`);
  const rank = (rankResult[0]?.cnt ?? 0) + 1;

  // Referral count
  const referralResult = await db
    .select({ cnt: count() })
    .from(usersTable)
    .where(eq(usersTable.referredBy, userId));
  const referralCount = referralResult[0]?.cnt ?? 0;

  // Tasks completed
  const tasksResult = await db
    .select({ cnt: count() })
    .from(taskCompletionsTable)
    .where(eq(taskCompletionsTable.userId, userId));
  const tasksCompleted = tasksResult[0]?.cnt ?? 0;

  // Streak
  const logins = await db
    .select()
    .from(dailyLoginsTable)
    .where(eq(dailyLoginsTable.userId, userId))
    .orderBy(sql`${dailyLoginsTable.loginDate} DESC`)
    .limit(30);

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < logins.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const loginDate = new Date(logins[i].loginDate);
    if (loginDate.toDateString() === expected.toDateString()) {
      streak++;
    } else {
      break;
    }
  }

  // Total game plays
  const playsResult = await db
    .select({ cnt: count() })
    .from(gamePlaysTable)
    .where(eq(gamePlaysTable.userId, userId));
  const totalGamePlays = playsResult[0]?.cnt ?? 0;

  return res.json({
    totalPoints: user.points,
    rank: Number(rank),
    referralCount: Number(referralCount),
    tasksCompleted: Number(tasksCompleted),
    streak,
    totalGamePlays: Number(totalGamePlays),
  });
});

router.get("/referrals", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(401).json({ error: "User not found" });

  const referredUsers = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.referredBy, userId))
    .orderBy(sql`${usersTable.createdAt} DESC`);

  const totalReferrals = referredUsers.length;
  const totalPointsEarned = totalReferrals * 500;
  const botUsername = "PointsPawBot";
  const referralLink = `https://t.me/${botUsername}?start=${user.referralCode}`;

  return res.json({
    referralCode: user.referralCode,
    referralLink,
    totalReferrals,
    totalPointsEarned,
    referredUsers: referredUsers.map((u) => ({
      firstName: u.firstName,
      username: u.username,
      joinedAt: u.createdAt.toISOString(),
      pointsEarned: 500,
    })),
  });
});

export default router;
