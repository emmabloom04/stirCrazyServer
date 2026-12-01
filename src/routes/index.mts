import { Router } from "express";
import { getApiRoot } from '../controllers/status.controller.mts';
import recipeRoutes from "./recipe.routes.mts";

const router:Router = Router();

router.get("/", getApiRoot);
router.use("/recipes", recipeRoutes);

export default router;