import type { AuthenticatedUser } from "./types.mts";

declare global {
   namespace Express {
      interface Request {
         authUser?: AuthenticatedUser;
      }
   }
}

export {};
