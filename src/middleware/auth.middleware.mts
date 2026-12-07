import type { RequestHandler } from "express";
import CustomError from "../errors/CustomError.mts";
import authService from "../services/auth.service.mts";

function extractBearerToken(authorization: string | undefined): string | null {
   if (!authorization) {
      return null;
   }

   const match = /^Bearer ([A-Za-z0-9_-]+)$/.exec(authorization);
   return match?.[1] ?? null;
}

function unauthorized(): CustomError<ErrorCode> {
   return new CustomError({
      message: "A valid bearer token is required.",
      statusCode: 401,
      code: "ERR_AUTH",
   });
}

export const requireAuthentication: RequestHandler = async (req, _res, next) => {
   const token = extractBearerToken(req.get("authorization"));
   const user = token ? await authService.authenticate(token) : null;

   if (!user) {
      throw unauthorized();
   }

   req.authUser = user;
   next();
};

export const optionalAuthentication: RequestHandler = async (req, _res, next) => {
   const authorization = req.get("authorization");
   if (!authorization) {
      next();
      return;
   }

   const token = extractBearerToken(authorization);
   const user = token ? await authService.authenticate(token) : null;
   if (!user) {
      throw unauthorized();
   }

   req.authUser = user;
   next();
};
