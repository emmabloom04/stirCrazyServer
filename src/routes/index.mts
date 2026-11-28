import { Router } from "express";
import { getApiRoot } from '../controllers/status.controller.mts';

const router:Router = Router();

router.get("/", getApiRoot);

export default router;