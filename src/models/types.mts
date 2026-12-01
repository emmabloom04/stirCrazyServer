
export interface Favorite {
   _id: string;
   userId: string;
   recipeId: string;
   personalNote?: string;
   savedAt: Date;
   updatedAt?: Date;
}

export interface Recipe {
   _id: string;
   name: string;
   image?: string;
   authorId?: string;
   authorName?: string;
   description?: string;
   servings: number;
   prepTimeMinutes: number;
   cookTimeMinutes: number;
   ingredients: Ingredient[];
   instructions: Instruction[];
   tags: Tag[];
   visability: "public" | "private";
   createdAt: Date;
   updatedAt?: Date;
}

export interface Ingredient {
   amount: string;
   ingredient: string;
}

export interface Instruction {
   instruction: string;
}

export interface Tag {
   name: string;
   tagType?: "cuisine" | "mealType" | "dietary" | "occasion" | "course" | "method";
}

export interface User {
   _id: string;
   username: string;
   email: string;
   passwordHash: string;
   role: "user" | "admin";
   createdAt: Date;
   favorites?: Favorite[];
}