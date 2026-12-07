import mongodb from "../database/index.mts";
import type { AuthSession } from "./types.mts";

async function createSession(session: AuthSession): Promise<void> {
   await mongodb.getDb().collection<AuthSession>("sessions").insertOne(session);
}

async function getValidSession(
   tokenHash: string,
   now: Date,
): Promise<AuthSession | null> {
   return mongodb
      .getDb()
      .collection<AuthSession>("sessions")
      .findOne({ tokenHash, expiresAt: { $gt: now } });
}

async function deleteSession(tokenHash: string): Promise<void> {
   await mongodb.getDb().collection<AuthSession>("sessions").deleteOne({ tokenHash });
}

export default {
   createSession,
   getValidSession,
   deleteSession,
};
