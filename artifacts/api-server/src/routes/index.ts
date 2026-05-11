import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import dailyLoginRouter from "./daily_login";
import tasksRouter from "./tasks";
import gameRouter from "./game";
import leaderboardRouter from "./leaderboard";
import withdrawalsRouter from "./withdrawals";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(dailyLoginRouter);
router.use(tasksRouter);
router.use(gameRouter);
router.use(leaderboardRouter);
router.use(withdrawalsRouter);

export default router;
