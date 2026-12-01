import { MongoClient, ServerApiVersion } from "mongodb";
import * as argon2 from "argon2";

// use this when creating new users - for password hash
// const hashedPassword = await argon2.hash("password");

const uri = process.env.MONGO_URI;
if (!uri) {
   throw new Error("MONGO_URI is not set. Run with --env-file=.env");
}

const client = new MongoClient(uri, {
   serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
   },
})

const dropIfExists = async (db, name) => {
   try {
      await db.collection(name).drop();
      console.log(`Collection '${name}' dropped`);
   } catch (err) {
      if (err.codeName === "NamespaceNotFound") {
         console.log(`Collection '${name}' not found`);
      } else {
         console.error(err.message);
      }
   }
};

const init = async () => {
   try {
      await client.connect();
      console.log("Connected to MongoDB");

      const db = client.db(process.env.MONGO_DATABASE);

      // drop old collections
      await dropIfExists(db, "users");
      await dropIfExists(db, "recipes");

      await db.createCollection("users");
      await db.createCollection("recipes");

      console.log("Seeding complete");
   } catch (error) {
      console.error(error.message);
   } finally {
      await client.close();
   }
};

init();