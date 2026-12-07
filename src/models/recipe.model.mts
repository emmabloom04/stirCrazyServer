import mongodb from "../database/index.mts";
import type { Recipe } from "./types.mts";
import type { Collection, Filter } from "mongodb";

async function getAllRecipes(userId?: string): Promise<Recipe[]> {
   const recipesCollection: Collection<Recipe> = mongodb.getDb().collection<Recipe>('recipes');
   const filter: Filter<Recipe> = userId
      ? { $or: [{ visability: "public" }, { authorId: userId }] }
      : { visability: "public" };
   const cursor = await recipesCollection.find(filter);
   const recipes = await cursor.toArray();
   
   return recipes;
}

async function getRecipeById(id: string, userId?: string): Promise<Recipe | null> {
   const filter: Filter<Recipe> = userId
      ? {
           _id: id,
           $or: [{ visability: "public" }, { authorId: userId }],
        }
      : { _id: id, visability: "public" };
   const recipe = await mongodb
      .getDb()
      .collection<Recipe>('recipes')
      .findOne(filter);
   return recipe;
}

async function createRecipe(recipe: Recipe): Promise<void> {
   await mongodb.getDb().collection<Recipe>("recipes").insertOne(recipe);
}

export default {
   getAllRecipes,
   getRecipeById,
   createRecipe,
}