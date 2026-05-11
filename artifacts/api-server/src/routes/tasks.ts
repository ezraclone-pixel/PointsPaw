import { Router } from "express";
import { db, usersTable, tasksTable, taskCompletionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { CompleteTaskParams } from "@workspace/api-zod";

const router = Router();

router.get("/tasks", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.userId!;

  const allTasks = await db.select().from(tasksTable).where(eq(tasksTable.isActive, true));
  const completions = await db
    .select()
    .from(taskCompletionsTable)
    .where(eq(taskCompletionsTable.userId, userId));

  const completionMap = new Map(completions.map((c) => [c.taskId, c]));

  return res.json(
    allTasks.map((task) => {
      const completion = completionMap.get(task.id);
      return {
        id: task.id,
        title: task.title,
        description: task.description,
        type: task.type,
        rewardPoints: task.rewardPoints,
        channelUrl: task.channelUrl,
        isActive: task.isActive,
        completed: !!completion,
        completedAt: completion?.completedAt?.toISOString() ?? null,
      };
    }),
  );
});

router.post("/tasks/:taskId/complete", requireAuth, async (req: AuthenticatedRequest, res) => {
  const paramParsed = CompleteTaskParams.safeParse({ taskId: Number(req.params.taskId) });
  if (!paramParsed.success) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  const { taskId } = paramParsed.data;
  const userId = req.userId!;

  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, taskId));
  if (!task || !task.isActive) {
    return res.status(404).json({ error: "Task not found" });
  }

  const [existing] = await db
    .select()
    .from(taskCompletionsTable)
    .where(and(eq(taskCompletionsTable.userId, userId), eq(taskCompletionsTable.taskId, taskId)));

  if (existing) {
    return res.status(400).json({ error: "Task already completed" });
  }

  await db.insert(taskCompletionsTable).values({ userId, taskId });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const newTotal = (user?.points ?? 0) + task.rewardPoints;
  await db.update(usersTable).set({ points: newTotal }).where(eq(usersTable.id, userId));

  return res.json({ pointsEarned: task.rewardPoints, newTotal });
});

export default router;
