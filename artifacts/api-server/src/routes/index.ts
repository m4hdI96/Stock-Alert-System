import { Router, type IRouter } from "express";
import healthRouter from "./health";
import produitsRouter from "./produits";
import clientsRouter from "./clients";
import mouvementsRouter from "./mouvements";
import alertesRouter from "./alertes";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(produitsRouter);
router.use(clientsRouter);
router.use(mouvementsRouter);
router.use(alertesRouter);
router.use(dashboardRouter);

export default router;
