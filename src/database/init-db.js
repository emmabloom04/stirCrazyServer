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

      try {
         const result = await db.collection("recipes").insertOne({
            _id: "testrecipe",
            name: "Chewy Chocolate Chip Cookies",
            image: 'https://www.simplyrecipes.com/thmb/uru4f9x1KXQlLnNJMTmeF0gIfaE=/750x0/filters:no_upscale():max_bytes(150000):strip_icc():format(webp)/__opt__aboutcom__coeus__resources__content_migration__simply_recipes__uploads__2017__05__2017-06-13-ChocolateChipCookies-17-04094386d7514bdebe4a07a67f2849df.jpg',
            authorName: "Emma Christensen",
            description: "If you are a fan of chocolate chip cookies, you generally fall into one of two camps: thin and crispy, or thick and chewy. This particular recipe is for the latter—thick and chewy chocolate chip cookies is what I grew up with and it remains my favorite cookie to this day.",
            servings: 42,
            prepTimeMinutes: 35,
            cookTimeMinutes: 12,
            ingredients: [
               {amount: "2 1/2 cups (350 g)", ingredient: "all purpose flour"},
               {amount: "2 to 4 tablespoons", ingredient: "nonfat milk powder"},
               {amount: "1 teaspoon", ingredient: "salt"},
               {amount: "1 teaspoon", ingredient: "baking soda"},
               {amount: "3/4 cup (150 g)", ingredient: "granulated sugar"},
               {amount: "3/4 cup (161 g)", ingredient: "dark brown sugar"},
               {amount: "1 cup (8 oz)", ingredient: "unsalted butter, very soft"},
               {amount: "2", ingredient: "large eggs"},
               {amount: "1 teaspoon", ingredient: "vanilla extract"},
               {amount: "12 oz bag(about 2 cups)", ingredient: "semisweet chocolate chips"}
            ],
            instructions: [
               {instruction: "In a medium mixing bowl, combine the flour, milk powder, salt, and bakind soda and whisk to mix. Set aside."},
               {instruction: "With an electric mixer or in a stand mixer with a beater attachment, beat together the granulated sugar, brown sugar, and softened butter on medium speed until combined, 30 to 60 seconds. Pick out any large pebbles of hard brown sugar that you see. Scrape down the sides of the bowl and the beaters."},
               {instruction: "Add the eggs and vanilla to the butter-sugar mixture and beat at medium speed until no clumps or streaks remain, 10 to 20 seconds. Scrape down the sides of the bowl and the beaters."},
               {instruction: "Add the flour mixture all at once. Beat on low speed just until no more dry streaks of flour are visible, 20 to 40 seconds. You may still see some flecks of milk powder - this is fine."},
               {instruction: "Add all of the chocolate chips and beat on low speed for just a few seconds until the chips are evenly incorporated."},
               {instruction: "Scrape down the sides of the bowl and the beater. Cover the bowl and refrigerate for at least 30 minutes or up to three dats. (Or freeze in individual scoops for up to 3 months.)"},
               {instruction: "Heat the oven to 375 degrees F. Place a rack in the middle of the oven. Line two baking sheets with silicon baking mats or parchment. I usually bake my cookies one sheet at a time to help them bake evenly. If you prefer, or are crunched for time, bake two sheets at a time with one sheet in the upper third of the oven and the other in the lower third of the oven."},
               {instruction: "Use a medium cookie scoop (or a well-mounded tablespoon measure) to scoop the dough out onto one of the baking sheets. Space the cookies about 2 inches apart."},
               {instruction: "Bake the cookies for 10 to 12 minutes. While the first batch bakes, scoop the cookies for the next batch. The cookies are done when they look slightly puffed in the middle and are starting to turn toasty at the edges."},
               {instruction: "Cool the cookies on the baking sheet for about 5 minutes, or until the puffed middles collapse and the cookies have firmed a little. Transfer the cookies to a wire cooling rack to cool completely."},
               {instruction: "Continue baking cookies in batches until all the cookie dough has bee used."},
               {instruction: "Enjoy!"}
            ],
            tags: [
               {name: "dessert", tagType: "course"},
               {name: "cookies", tagType: "mealType"}
            ],
            visability: "public",
            createdAt: new Date()
         })
         console.log(`New recipe created with the following id: ${result.insertedId}`);
      } catch (error) {
         console.error(error.message);
      }

      console.log("Seeding complete");
   } catch (error) {
      console.error(error.message);
   } finally {
      await client.close();
   }
};

init();