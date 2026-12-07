import mongodb from "../database/index.mts";
import type { User } from "./types.mts";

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

export default {
   getUserByEmail,
   getUserById,
   createUser,
}