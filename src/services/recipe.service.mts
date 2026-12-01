import EntityNotFoundError from "../errors/EntityNotFoundError.mts";
import recipeModel from "../models/recipe.model.mts";
import type { Recipe } from "../models/types.mts";

async function getAllRecipes(): Promise<Recipe[]> {
   return recipeModel.getAllRecipes();
}

async function getRecipeById(id: string): Promise<Recipe> {
   const recipe = await recipeModel.getRecipeById(id);

   if (!recipe) {
      throw new EntityNotFoundError({
         message: `Recipe with id "${id}" was not found.`,
         statusCode: 404,
         code: "ERR_NF",
      });
   }

   return recipe;
}

export default {
   getAllRecipes,
   getRecipeById,
};