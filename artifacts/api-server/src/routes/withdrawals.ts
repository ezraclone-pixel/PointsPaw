import { Router } from "express";
import { db, usersTable, withdrawalsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { CreateWithdrawalBody } from "@workspace/api-zod";

const router = Router();

const MIN_WITHDRAWAL = 1000;

router.get("/withdrawals", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const withdrawals = await db
    .select()
    .from(withdrawalsTable)
    .where(eq(withdrawalsTable.userId, userId))
    .orderBy(desc(withdrawalsTable.createdAt));

  return res.json(
    withdrawals.map((w) => ({
      id: w.id,
      points: w.points,
      walletAddress: w.walletAddress,
      method: w.method,
      status: w.status,
      createdAt: w.createdAt.toISOString(),
      processedAt: w.processedAt?.toISOString() ?? null,
    })),
  );
});

router.post("/withdrawals", requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = CreateWithdrawalBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { points, walletAddress, method } = parsed.data;
  const userId = req.userId!;

  if (points < MIN_WITHDRAWAL) {
    return res.status(400).json({ error: `Minimum withdrawal is ${MIN_WITHDRAWAL} points` });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user || user.points < points) {
    return res.status(400).json({ error: "Insufficient points" });
  }

  // Deduct points and create withdrawal
  await db.update(usersTable).set({ points: user.points - points }).where(eq(usersTable.id, userId));

  const [withdrawal] = await db
    .insert(withdrawalsTable)
    .values({ userId, points, walletAddress, method, status: "pending" })
    .returning();

  return res.status(201).json({
    id: withdrawal.id,
    points: withdrawal.points,
    walletAddress: withdrawal.walletAddress,
    method: withdrawal.method,
    status: withdrawal.status,
    createdAt: withdrawal.createdAt.toISOString(),
    processedAt: null,
  });
});

export default router;
