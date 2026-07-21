import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import districtsRouter from "./districts.js";
import locationsRouter from "./locations.js";
import submissionsRouter from "./submissions.js";
import leaderboardRouter from "./leaderboard.js";
import analyticsRouter from "./analytics.js";
import badgesRouter from "./badges.js";
import rewardsRouter from "./rewards.js";

const router = Router();

router.use("/healthz", healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/districts", districtsRouter);
router.use("/locations", locationsRouter);
router.use("/submissions", submissionsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/analytics", analyticsRouter);
router.use("/badges", badgesRouter);
router.use("/rewards", rewardsRouter);

export default router;
