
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
   instructions: string[];
   tags: Tag[];
   visibility: "public" | "private";
   createdAt: Date;
   updatedAt?: Date;
}

export interface PublicUser {
   _id: string;
   username: string;
   email: string;
}

export interface AuthenticatedUser {
   userId: string;
   username: string;
}

export interface AuthSession {
   _id: string;
   userId: string;
   tokenHash: string;
   expiresAt: Date;
   createdAt: Date;
}

export interface Tag {
   name: string;
   tagType?: "cuisine" | "mealType" | "dietary" | "occasion" | "course" | "method";
}

export interface Ingredient {
   amount: string;
   ingredient: string;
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