import { Router } from "express";
import { db, usersTable, gamePlaysTable } from "@workspace/db";
import { eq, and, sql, count, sum } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { RecordGamePlayBody } from "@workspace/api-zod";

const router = Router();

const MAX_PLAYS_PER_DAY = 5;
const POINTS_PER_PLAY = 50;

router.get("/game/status", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const todayPlays = await db
    .select({ cnt: count(), totalPoints: sum(gamePlaysTable.pointsEarned) })
    .from(gamePlaysTable)
    .where(
      and(
        eq(gamePlaysTable.userId, userId),
        sql`${gamePlaysTable.playedAt} >= ${today.toISOString()}`,
        sql`${gamePlaysTable.playedAt} < ${tomorrow.toISOString()}`,
      ),
    );

  const playsToday = Number(todayPlays[0]?.cnt ?? 0);
  const totalPointsToday = Number(todayPlays[0]?.totalPoints ?? 0);
  const playsRemaining = Math.max(0, MAX_PLAYS_PER_DAY - playsToday);

  return res.json({
    playsToday,
    maxPlays: MAX_PLAYS_PER_DAY,
    playsRemaining,
    totalPointsToday,
  });
});

router.post("/game/play", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const parsed = RecordGamePlayBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { score } = parsed.data;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const todayPlays = await db
    .select({ cnt: count() })
    .from(gamePlaysTable)
    .where(
      and(
        eq(gamePlaysTable.userId, userId),
        sql`${gamePlaysTable.playedAt} >= ${today.toISOString()}`,
        sql`${gamePlaysTable.playedAt} < ${tomorrow.toISOString()}`,
      ),
    );

  const playsToday = Number(todayPlays[0]?.cnt ?? 0);
  if (playsToday >= MAX_PLAYS_PER_DAY) {
    return res.status(400).json({ error: "Daily play limit reached" });
  }

  // Points = base + bonus for high score
  const pointsEarned = POINTS_PER_PLAY + Math.min(Math.floor(score / 10), 100);

  await db.insert(gamePlaysTable).values({ userId, score, pointsEarned });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const newTotal = (user?.points ?? 0) + pointsEarned;
  await db.update(usersTable).set({ points: newTotal }).where(eq(usersTable.id, userId));

  const playsRemaining = Math.max(0, MAX_PLAYS_PER_DAY - playsToday - 1);

  return res.json({ pointsEarned, newTotal, playsRemaining });
});

export default router;
