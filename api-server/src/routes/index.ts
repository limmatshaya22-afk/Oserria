import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profileRouter from "./profile";
import storageRouter from "./storage";
import subjectsRouter from "./subjects";
import plannerRouter from "./planner";
import studySessionsRouter from "./study-sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profileRouter);
router.use(subjectsRouter);
router.use(storageRouter);
router.use(plannerRouter);
router.use(studySessionsRouter);

export default router;
