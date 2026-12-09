import mongodb from "../database/index.mts";
import type { Recipe } from "./types.mts";
import type { Collection, Filter } from "mongodb";

async function getAllRecipes(userId?: string): Promise<Recipe[]> {
  const recipesCollection: Collection<Recipe> = mongodb
    .getDb()
    .collection<Recipe>("recipes");
  const filter: Filter<Recipe> = userId
    ? { $or: [{ visibility: "public" }, { authorId: userId }] }
    : { visibility: "public" };
  const cursor = await recipesCollection.find(filter);
  const recipes = await cursor.toArray();

  return recipes;
}

async function getRecipeById(
  id: string,
  userId?: string,
): Promise<Recipe | null> {
  const filter: Filter<Recipe> = userId
    ? {
        _id: id,
        $or: [{ visibility: "public" }, { authorId: userId }],
      }
    : { _id: id, visibility: "public" };
  const recipe = await mongodb
    .getDb()
    .collection<Recipe>("recipes")
    .findOne(filter);
  return recipe;
}

async function getRecipesByIds(
  ids: string[],
  userId: string,
): Promise<Recipe[]> {
  const filter: Filter<Recipe> = {
    _id: { $in: ids },
    $or: [{ visibility: "public" }, { authorId: userId }],
  };

  const recipes = await mongodb
    .getDb()
    .collection<Recipe>("recipes")
    .find(filter)
    .toArray();

  return recipes;
}

async function createRecipe(recipe: Recipe): Promise<void> {
  await mongodb.getDb().collection<Recipe>("recipes").insertOne(recipe);
}

async function replaceRecipe(recipe: Recipe): Promise<void> {
  await mongodb
    .getDb()
    .collection<Recipe>("recipes")
    .replaceOne({ _id: recipe._id, authorId: recipe.authorId }, recipe);
}

async function deleteRecipe(id: string, authorId: string): Promise<boolean> {
  const result = await mongodb
    .getDb()
    .collection<Recipe>("recipes")
    .deleteOne({ _id: id, authorId });
  return result.deletedCount === 1;
}

export default {
  getAllRecipes,
  getRecipeById,
  getRecipesByIds,
  createRecipe,
  replaceRecipe,
  deleteRecipe,
};
