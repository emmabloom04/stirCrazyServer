import userModel from "../models/user.model.mts";
import recipeModel from "../models/recipe.model.mts";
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
export default { getFavoriteRecipes };
