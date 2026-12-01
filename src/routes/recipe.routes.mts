import { Router } from "express";
import recipeService from "../services/recipe.service.mts";

const router = Router();

router.get("/", async (_req, res) => {
   const recipes = await recipeService.getAllRecipes();
   res.status(200).json(recipes);
});

router.get("/:id", async (req, res) => {
   const recipe = await recipeService.getRecipeById(req.params.id);
   res.status(200).json(recipe);
});

export default router;