import userModel from "../models/user.model.mts";
import recipeModel from "../models/recipe.model.mts";
import { randomUUID } from "crypto";
import EntityNotFoundError from "../errors/EntityNotFoundError.mts";
import { type Favorite } from "../models/types.mts";
import { type RecipeResponse, toRecipeResponse } from "./recipe.service.mts";

async function getFavoriteRecipes(userId: string): Promise<RecipeResponse[]> {
  const user = await userModel.getUserById(userId);
  if (!user || !user.favorites) {
    return [];
  }

  const favoriteRecipeIds = user.favorites.map((favorite) => favorite.recipeId);
  const favoriteRecipes = await recipeModel.getRecipesByIds(
    favoriteRecipeIds,
    userId,
  );

  return favoriteRecipes.map(toRecipeResponse);
}

async function addFavoriteRecipe(
  userId: string,
  recipeId: string,
  personalNote?: string,
) {
  const recipe = await recipeModel.getRecipeById(recipeId, userId);
  if (!recipe) {
    throw new EntityNotFoundError({
      message: `Recipe with id "${recipeId}" was not found.`,
      statusCode: 404,
      code: "ERR_NF",
    });
  }

  const favorite: Favorite = {
    _id: randomUUID(),
    userId,
    recipeId,
    personalNote,
    savedAt: new Date(),
  };

  const added = await userModel.addFavorite(userId, favorite);
  return { added, favorite };
}

async function removeFavoriteRecipe(
  userId: string,
  recipeId: string,
): Promise<boolean> {
  return userModel.removeFavorite(userId, recipeId);
}

export default {
  getFavoriteRecipes,
  addFavoriteRecipe,
  removeFavoriteRecipe,
};
