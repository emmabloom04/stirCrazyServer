import { Router } from "express";
import {
   optionalAuthentication,
   requireAuthentication,
} from "../middleware/auth.middleware.mts";
import CustomError from "../errors/CustomError.mts";
import recipeService from "../services/recipe.service.mts";

const router = Router();

router.get("/", optionalAuthentication, async (req, res) => {
   const recipes = await recipeService.getAllRecipes(req.authUser?.userId);
   res.status(200).json(recipes);
});

router.get("/:id", optionalAuthentication, async (req, res) => {
   const id = req.params.id;
   if (typeof id !== "string") {
      throw new CustomError({
         message: "Recipe ID must be a single string.",
         statusCode: 400,
         code: "ERR_VALID",
      });
   }
   const recipe = await recipeService.getRecipeById(
      id,
      req.authUser?.userId,
   );
   res.status(200).json(recipe);
});

router.post("/", requireAuthentication, async (req, res) => {
   if (!req.authUser) {
      throw new CustomError({
         message: "A valid bearer token is required.",
         statusCode: 401,
         code: "ERR_AUTH",
      });
   }
   const recipe = await recipeService.createRecipe(req.body, req.authUser);
   res.status(201).location(`/api/v1/recipes/${recipe._id}`).json(recipe);
});

router.put("/:id", requireAuthentication, async (req, res) => {
   const id = req.params.id;
   if (typeof id !== "string") {
      throw new CustomError({ message: "Recipe ID must be a single string.", statusCode: 400, code: "ERR_VALID" });
   }
   if (!req.authUser) {
      throw new CustomError({ message: "A valid bearer token is required.", statusCode: 401, code: "ERR_AUTH" });
   }
   const recipe = await recipeService.updateRecipe(id, req.body, req.authUser);
   res.status(200).json(recipe);
});

router.delete("/:id", requireAuthentication, async (req, res) => {
   const id = req.params.id;
   if (typeof id !== "string") {
      throw new CustomError({ message: "Recipe ID must be a single string.", statusCode: 400, code: "ERR_VALID" });
   }
   if (!req.authUser) {
      throw new CustomError({ message: "A valid bearer token is required.", statusCode: 401, code: "ERR_AUTH" });
   }
   await recipeService.deleteRecipe(id, req.authUser);
   res.status(204).end();
});

export default router;