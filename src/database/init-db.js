import mongodb from "./index.mts";
import { recipes } from "./recipes.js";
import { formatImportedRecipe } from "../services/recipe-import.service.mts";

function createSeedId(name) {
   const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
   return `seed-${slug || "recipe"}`;
}

function removeEmptyTags(source, recipeNumber) {
   if (!Array.isArray(source.tags)) {
      return source;
   }

   const tags = source.tags.filter((tag) => {
      const keep = tag && typeof tag.name === "string" && tag.name.trim();
      if (!keep) {
         console.warn(`Ignoring blank tag on seed recipe ${recipeNumber}.`);
      }
      return keep;
   });

   return { ...source, tags };
}

async function seedRecipes() {
   const collection = mongodb.getDb().collection("recipes");
   const legacyRecipe = await collection.deleteOne({ _id: "testrecipe" });
   if (legacyRecipe.deletedCount > 0) {
      console.log("Removed legacy testrecipe document.");
   }

   let seededCount = 0;

   for (const [index, source] of recipes.entries()) {
      if (!source || typeof source.name !== "string" || !source.name.trim()) {
         console.warn(`Skipping seed recipe ${index + 1}: name is required.`);
         continue;
      }

      let recipe;
      try {
         recipe = formatImportedRecipe(removeEmptyTags(source, index + 1), {
            id: createSeedId(source.name),
            authorName: source.authorName || undefined,
            visability: source.visability === "public" ? "public" : "private",
         });
      } catch (error) {
         const message =
            error instanceof Error ? error.message : "Invalid recipe data.";
         console.warn(`Skipping seed recipe ${index + 1}: ${message}`);
         continue;
      }

      const { _id, createdAt, ...fields } = recipe;
      await collection.updateOne(
         { _id },
         { $set: fields, $setOnInsert: { createdAt } },
         { upsert: true },
      );
      seededCount += 1;
   }

   console.log(`Seeded ${seededCount} recipe(s); invalid entries were skipped.`);
}

try {
   await mongodb.initDb();
   await seedRecipes();
} finally {
   await mongodb.closeDb();
}
