import { Router, type IRouter } from "express";
import healthRouter from "./health";
import guesthousesRouter from "./guesthouses";
import regionsRouter from "./regions";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(guesthousesRouter);
router.use(regionsRouter);
router.use(adminRouter);

export default router;
