import { randomUUID } from "node:crypto";
import type { Ingredient, Recipe, Tag } from "../models/types.mts";

export interface RecipeImportMetadata {
   servings?: number;
   prepTimeMinutes?: number;
   cookTimeMinutes?: number;
   id?: string;
   authorId?: string;
   authorName?: string;
   visibility?: Recipe["visibility"];
}

interface ExternalRecipe {
   title: string;
   description?: string;
   image?: string;
   servings: number;
   prepTimeMinutes: number;
   cookTimeMinutes: number;
   ingredients: Ingredient[];
   directions: string[];
   tags: Tag[];
   authorName?: string;
}

const quantityPattern =
   String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\.\d+)`;
const amountUnitPattern =
   String.raw`(?:cups?|tablespoons?|tbsps?|teaspoons?|tsps?|ounces?|oz|pounds?|lbs?|grams?|g|kilograms?|kg|milliliters?|ml|liters?|l|pints?|quarts?|gallons?|pinches?|dashes?|cans?|eggs?|cloves?|slices?|packages?|pkgs?|sticks?|bunches?|heads?|large|medium|small|bags?|boxes|bottles?|jars?|pieces?|stalks?|sprigs?|leaves?|sheets?)`;
const ingredientLinePattern = new RegExp(
   `^(${quantityPattern}(?:\\s+(?:to|[-–])\\s*${quantityPattern})?(?:\\s+${amountUnitPattern})?(?:\\s*\\([^)]*\\))?(?:\\s*\\+\\s*${quantityPattern}\\s+${amountUnitPattern})?(?:\\s*\\([^)]*\\))?(?:\\s+${amountUnitPattern})?)\\s+(.+)$`,
   "i",
);

const tagTypes = [
   "cuisine",
   "mealType",
   "dietary",
   "occasion",
   "course",
   "method",
] as const;

function isTagType(value: unknown): value is NonNullable<Tag["tagType"]> {
   return tagTypes.some((tagType) => tagType === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
   return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireTextArray(
   value: unknown,
   field: string,
   allowEmpty = false,
): string[] {
   if (
      !Array.isArray(value) ||
      (!allowEmpty && value.length === 0) ||
      value.some((entry) => typeof entry !== "string" || entry.trim().length === 0)
   ) {
      const emptyArrayRequirement = allowEmpty ? "" : "non-empty ";
      throw new TypeError(
         `Recipe import "${field}" must be a ${emptyArrayRequirement}array of non-empty strings.`,
      );
   }

   return value.map((entry: string) => entry.trim());
}

export function parseIngredientLine(value: unknown): Ingredient {
   if (isRecord(value)) {
      if (
         typeof value.amount !== "string" ||
         typeof value.ingredient !== "string" ||
         !value.ingredient.trim()
      ) {
         throw new TypeError(
            'Recipe ingredient objects require string "amount" and non-empty string "ingredient" fields.',
         );
      }

      return {
         amount: value.amount.trim(),
         ingredient: value.ingredient.trim(),
      };
   }
   if (typeof value !== "string" || !value.trim()) {
      throw new TypeError("Each recipe ingredient must be a non-empty string or ingredient object.");
   }

   const line = value.trim();
   const match = ingredientLinePattern.exec(line);
   if (!match?.[1] || !match[2]) {
      return { amount: "", ingredient: line };
   }

   return {
      amount: match[1].trim(),
      ingredient: match[2].trim(),
   };
}

function parseIngredientList(value: unknown): Ingredient[] {
   const ingredients = typeof value === "string" ? value.split(",") : value;
   if (
      !Array.isArray(ingredients) ||
      ingredients.length === 0
   ) {
      throw new TypeError(
         'Recipe import "ingredients" must be a non-empty array or comma-separated string.',
      );
   }

   return ingredients.map(parseIngredientLine);
}

function parseTags(value: unknown): Tag[] {
   if (value === undefined) {
      return [];
   }
   if (!Array.isArray(value)) {
      throw new TypeError('Recipe import "tags" must be an array.');
   }

   return value.map((tag): Tag => {
      if (typeof tag === "string" && tag.trim()) {
         return { name: tag.trim() };
      }
      if (!isRecord(tag) || typeof tag.name !== "string" || !tag.name.trim()) {
         throw new TypeError('Recipe import tags must have a non-empty "name".');
      }
      if (tag.tagType === undefined) {
         return { name: tag.name.trim() };
      }
      if (!isTagType(tag.tagType)) {
         throw new TypeError(`Recipe import tag "${tag.name}" has an invalid tagType.`);
      }

      return {
         name: tag.name.trim(),
         tagType: tag.tagType,
      };
   });
}

export function splitNumberedInstructions(value: string): string[] {
   const text = value.trim();
   if (!text) {
      throw new TypeError("Recipe instructions must not be empty.");
   }

   const markers = Array.from(text.matchAll(/(?:^|\s)(\d+)[.)]\s+/g));
   const firstMarker = markers[0];
   if (!firstMarker || text.slice(0, firstMarker.index).trim()) {
      return [text];
   }

   const firstNumber = Number(firstMarker[1]);
   if (
      markers.some(
         (marker, index) => Number(marker[1]) !== firstNumber + index,
      )
   ) {
      return [text];
   }

   return markers.map((marker, index) => {
      const start = marker.index + marker[0].length;
      const nextMarker = markers[index + 1];
      const end = nextMarker?.index ?? text.length;
      const instruction = text.slice(start, end).trim();

      if (!instruction) {
         throw new TypeError("Recipe instructions must not be empty.");
      }

      return instruction;
   });
}

function parseInstructions(value: unknown): string[] {
   const entries =
      typeof value === "string"
         ? [value]
         : requireTextArray(value, "directions");

   return entries.flatMap(splitNumberedInstructions);
}

function requireInteger(
   value: unknown,
   field: string,
   minimum: number,
): number {
   if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      value < minimum
   ) {
      throw new TypeError(
         `Recipe import "${field}" must be a whole number of at least ${minimum}.`,
      );
   }

   return value;
}

function parseExternalRecipe(
   input: unknown,
   metadata: RecipeImportMetadata,
): ExternalRecipe {
   if (!isRecord(input)) {
      throw new TypeError("Recipe import must be a JSON object.");
   }

   const title = input.title ?? input.name;
   const directions = input.directions ?? input.instructions;
   if (typeof title !== "string" || title.trim().length === 0) {
      throw new TypeError('Recipe import "title" or "name" must be non-empty.');
   }
   if (
      input.description !== undefined &&
      typeof input.description !== "string"
   ) {
      throw new TypeError('Recipe import "description" must be a string.');
   }
   if (input.image !== undefined && typeof input.image !== "string") {
      throw new TypeError('Recipe import "image" must be a string when provided.');
   }
   if (
      input.authorName !== undefined &&
      typeof input.authorName !== "string"
   ) {
      throw new TypeError('Recipe import "authorName" must be a string.');
   }

   return {
      title: title.trim(),
      ...(typeof input.description === "string" && input.description.trim()
         ? { description: input.description.trim() }
         : {}),
      ...(typeof input.image === "string" && input.image.trim()
         ? { image: input.image.trim() }
         : {}),
      servings: requireInteger(
         metadata.servings ?? input.servings,
         "servings",
         1,
      ),
      prepTimeMinutes: requireInteger(
         metadata.prepTimeMinutes ?? input.prepTimeMinutes,
         "prepTimeMinutes",
         0,
      ),
      cookTimeMinutes: requireInteger(
         metadata.cookTimeMinutes ?? input.cookTimeMinutes,
         "cookTimeMinutes",
         0,
      ),
      ingredients: parseIngredientList(input.ingredients),
      directions: parseInstructions(directions),
      tags: parseTags(input.tags),
      ...(typeof input.authorName === "string" && input.authorName.trim()
         ? { authorName: input.authorName.trim() }
         : {}),
   };
}

function validateMetadata(metadata: RecipeImportMetadata): void {
   for (const [field, value] of Object.entries({
      id: metadata.id,
      authorId: metadata.authorId,
      authorName: metadata.authorName,
   })) {
      if (value !== undefined && (typeof value !== "string" || !value.trim())) {
         throw new TypeError(`Recipe import "${field}" must be non-empty when provided.`);
      }
   }

   if (
      metadata.visibility !== undefined &&
      metadata.visibility !== "public" &&
      metadata.visibility !== "private"
   ) {
      throw new TypeError('Recipe import "visibility" must be "public" or "private".');
   }
}

export function formatImportedRecipe(
   input: unknown,
   metadata: RecipeImportMetadata = {},
): Recipe {
   const source = parseExternalRecipe(input, metadata);
   validateMetadata(metadata);

   return {
      _id: metadata.id?.trim() ?? randomUUID(),
      name: source.title,
      ...(source.image ? { image: source.image } : {}),
      ...(metadata.authorId ? { authorId: metadata.authorId.trim() } : {}),
      ...((metadata.authorName ?? source.authorName)
         ? { authorName: (metadata.authorName ?? source.authorName)?.trim() }
         : {}),
      ...(source.description ? { description: source.description } : {}),
      servings: source.servings,
      prepTimeMinutes: source.prepTimeMinutes,
      cookTimeMinutes: source.cookTimeMinutes,
      ingredients: source.ingredients,
      instructions: source.directions,
      tags: source.tags,
      visibility: metadata.visibility ?? "private",
      createdAt: new Date(),
   };
}
