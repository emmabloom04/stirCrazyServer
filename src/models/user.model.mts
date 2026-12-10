import mongodb from "../database/index.mts";
import type { Favorite, User } from "./types.mts";

async function getUserByEmail(email: string): Promise<User | null> {
  const user = await mongodb
    .getDb()
    .collection<User>("users")
    .findOne({ email });
  return user;
}

async function getUserById(id: string): Promise<User | null> {
  return mongodb.getDb().collection<User>("users").findOne({ _id: id });
}

async function createUser(user: User): Promise<void> {
  await mongodb.getDb().collection<User>("users").insertOne(user);
}

async function addFavorite(
  userId: string,
  favorite: Favorite,
): Promise<boolean> {
  const result = await mongodb
    .getDb()
    .collection<User>("users")
    .updateOne(
      { _id: userId, "favorites.recipeId": { $ne: favorite.recipeId } },
      { $push: { favorites: favorite } },
    );
  return result.modifiedCount === 1;
}

async function removeFavorite(
  userId: string,
  recipeId: string,
): Promise<boolean> {
  const result = await mongodb
    .getDb()
    .collection<User>("users")
    .updateOne({ _id: userId }, { $pull: { favorites: { recipeId } } });
  return result.modifiedCount === 1;
}

export default {
  getUserByEmail,
  getUserById,
  createUser,
  addFavorite,
  removeFavorite,
};
