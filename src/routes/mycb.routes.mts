import { Router } from "express";
import { requireAuthentication } from "../middleware/auth.middleware.mts";
import CustomError from "../errors/CustomError.mts";
import mycbService from "../services/mycb.service.mts";

const router = Router();

router.get("/", requireAuthentication, async (req, res) => {
  if (!req.authUser) {
    throw new CustomError({
      message: "A valid bearer token is required.",
      statusCode: 401,
      code: "ERR_AUTH",
    });
  }
  const recipes = await mycbService.getFavoriteRecipes(req.authUser.userId);
  res.status(200).json(recipes);
});

router.post("/:recipeId", requireAuthentication, async (req, res) => {
  if (!req.authUser) {
    throw new CustomError({
      message: "A valid bearer token is required.",
      statusCode: 401,
      code: "ERR_AUTH",
    });
  }

  const recipeId = req.params.recipeId;
  if (typeof recipeId !== "string") {
    throw new CustomError({
      message: "Invalid recipe ID.",
      statusCode: 400,
      code: "ERR_VALID",
    });
  }

  const note =
    typeof req.body?.personalNote === "string"
      ? req.body.personalNote
      : undefined;
  const { added, favorite } = await mycbService.addFavoriteRecipe(
    req.authUser.userId,
    recipeId,
    note,
  );

  res
    .status(added ? 201 : 200)
    .json(added ? favorite : { message: "Already in cookbook." });
});

router.delete("/:recipeId", requireAuthentication, async (req, res) => {
  if (!req.authUser) {
    throw new CustomError({
      message: "A valid bearer token is required.",
      statusCode: 401,
      code: "ERR_AUTH",
    });
  }

  const recipeId = req.params.recipeId;
  if (typeof recipeId !== "string") {
    throw new CustomError({
      message: "Invalid recipe ID.",
      statusCode: 400,
      code: "ERR_VALID",
    });
  }

  await mycbService.removeFavoriteRecipe(req.authUser.userId, recipeId);

  res.status(204).end();
});
export default router;
