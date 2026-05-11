import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, desc, count, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

router.get("/leaderboard", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const top50 = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.points))
    .limit(50);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const rankResult = await db
    .select({ cnt: count() })
    .from(usersTable)
    .where(sql`${usersTable.points} > ${user?.points ?? 0}`);
  const myRank = Number(rankResult[0]?.cnt ?? 0) + 1;

  const entries = top50.map((u, idx) => ({
    rank: idx + 1,
    firstName: u.firstName,
    username: u.username,
    photoUrl: u.photoUrl,
    points: u.points,
    isCurrentUser: u.id === userId,
  }));

  return res.json({
    entries,
    myRank,
    myPoints: user?.points ?? 0,
  });
});

export default router;
