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
export default router;
