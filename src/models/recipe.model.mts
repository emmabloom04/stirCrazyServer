import mongodb from "../database/index.mts";
import type { Recipe } from "./types.mts";
import type { Collection } from "mongodb";

async function getAllRecipes(): Promise<Recipe[]> {
   const recipesCollection: Collection<Recipe> = mongodb.getDb().collection<Recipe>('recipes');
   const cursor = await recipesCollection.find();
   const recipes = await cursor.toArray();
   
   return recipes;
}

async function getRecipeById(id: string): Promise<Recipe | null> {
   const recipe = await mongodb.getDb().collection<Recipe>('recipes').findOne({_id: id});
   return recipe;
}

export default {
   getAllRecipes,
   getRecipeById
}