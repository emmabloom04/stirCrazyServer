import { Router } from "express";
import { getApiRoot } from '../controllers/status.controller.mts';
import authRoutes from "./auth.routes.mts";
import recipeRoutes from "./recipe.routes.mts";

const router:Router = Router();

router.get("/", getApiRoot);
router.use("/auth", authRoutes);
router.use("/recipes", recipeRoutes);

export default router;