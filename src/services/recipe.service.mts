import EntityNotFoundError from "../errors/EntityNotFoundError.mts";
import CustomError from "../errors/CustomError.mts";
import recipeModel from "../models/recipe.model.mts";
import type { AuthenticatedUser, Recipe } from "../models/types.mts";
import { calculateTotalTime, formatTimeInHoursAndMinutes } from "./recipe-time.service.mts";
import { formatImportedRecipe } from "./recipe-import.service.mts";

export interface RecipeResponse extends Omit<Recipe, "createdAt" | "updatedAt"> {
   createdAt: string;
   updatedAt?: string;
   totalTimeMinutes: number;
   totalTime: string;
}

export function toRecipeResponse(recipe: Recipe): RecipeResponse {
   const totalTimeMinutes = calculateTotalTime(
      recipe.prepTimeMinutes,
      recipe.cookTimeMinutes,
   );
   const { createdAt, updatedAt, ...recipeFields } = recipe;
   return {
      ...recipeFields,
      createdAt: createdAt.toISOString(),
      ...(updatedAt ? { updatedAt: updatedAt.toISOString() } : {}),
      totalTimeMinutes,
      totalTime: formatTimeInHoursAndMinutes(totalTimeMinutes),
   };
}

async function getAllRecipes(userId?: string): Promise<RecipeResponse[]> {
   const recipes = await recipeModel.getAllRecipes(userId);
   return recipes.map(toRecipeResponse);
}

async function getRecipeById(
   id: string,
   userId?: string,
): Promise<RecipeResponse> {
   const recipe = await recipeModel.getRecipeById(id, userId);

   if (!recipe) {
      throw new EntityNotFoundError({
         message: `Recipe with id "${id}" was not found.`,
         statusCode: 404,
         code: "ERR_NF",
      });
   }

   return toRecipeResponse(recipe);
}

async function createRecipe(
   input: unknown,
   author: AuthenticatedUser,
): Promise<RecipeResponse> {
   let recipe: Recipe;
   let response: RecipeResponse;
   try {
      recipe = formatImportedRecipe(input, {
         authorId: author.userId,
         authorName: author.username,
         visibility:
            typeof input === "object" && input !== null && "visibility" in input && input.visibility === "public"
               ? "public"
               : "private",
      });
      response = toRecipeResponse(recipe);
   } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) {
         throw new CustomError({
            message: error.message,
            statusCode: 400,
            code: "ERR_VALID",
         });
      }
      throw error;
   }

   await recipeModel.createRecipe(recipe);
   return response;
}

async function updateRecipe(
   id: string,
   input: unknown,
   author: AuthenticatedUser,
): Promise<RecipeResponse> {
   const existing = await recipeModel.getRecipeById(id, author.userId);
   if (!existing || existing.authorId !== author.userId) {
      throw new EntityNotFoundError({
         message: `Recipe with id "${id}" was not found.`,
         statusCode: 404,
         code: "ERR_NF",
      });
   }

   let recipe: Recipe;
   try {
      recipe = {
         ...formatImportedRecipe(input, {
            id,
            authorId: author.userId,
            authorName: author.username,
            visibility:
               typeof input === "object" && input !== null && "visibility" in input && input.visibility === "public"
                  ? "public"
                  : "private",
         }),
         createdAt: existing.createdAt,
         updatedAt: new Date(),
      };
   } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) {
         throw new CustomError({ message: error.message, statusCode: 400, code: "ERR_VALID" });
      }
      throw error;
   }

   await recipeModel.replaceRecipe(recipe);
   return toRecipeResponse(recipe);
}

async function deleteRecipe(id: string, author: AuthenticatedUser): Promise<void> {
   const deleted = await recipeModel.deleteRecipe(id, author.userId);
   if (!deleted) {
      throw new EntityNotFoundError({
         message: `Recipe with id "${id}" was not found.`,
         statusCode: 404,
         code: "ERR_NF",
      });
   }
}

export default {
   getAllRecipes,
   getRecipeById,
   createRecipe,
   updateRecipe,
   deleteRecipe,
};