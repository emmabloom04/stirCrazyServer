import { Router } from "express";
import authService from "../services/auth.service.mts";
import { requireAuthentication } from "../middleware/auth.middleware.mts";
import CustomError from "../errors/CustomError.mts";

const router = Router();

router.post("/register", async (req, res) => {
   const response = await authService.register(req.body);
   res.status(201).json(response);
});

router.post("/login", async (req, res) => {
   const response = await authService.login(req.body);
   res.status(200).json(response);
});

router.get("/me", requireAuthentication, (req, res) => {
   if (!req.authUser) {
      throw new CustomError({
         message: "A valid bearer token is required.",
         statusCode: 401,
         code: "ERR_AUTH",
      });
   }
   res.status(200).json(req.authUser);
});

router.post("/logout", requireAuthentication, async (req, res) => {
   const token = req.get("authorization")?.slice("Bearer ".length);
   if (token) {
      await authService.revoke(token);
   }
   res.status(204).end();
});

export default router;
