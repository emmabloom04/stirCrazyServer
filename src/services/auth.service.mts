import { createHash, randomBytes, randomUUID } from "node:crypto";
import * as argon2 from "argon2";
import { MongoServerError } from "mongodb";
import CustomError from "../errors/CustomError.mts";
import sessionModel from "../models/session.model.mts";
import userModel from "../models/user.model.mts";
import type { AuthenticatedUser, User } from "../models/types.mts";

const sessionLifetimeMilliseconds = 7 * 24 * 60 * 60 * 1000;

interface Credentials {
   email: string;
   password: string;
}

interface Registration extends Credentials {
   username: string;
}

interface PublicUser {
   _id: string;
   username: string;
   email: string;
}

export interface AuthResponse {
   token: string;
   tokenType: "Bearer";
   expiresAt: Date;
   user: PublicUser;
}

function isRecord(value: unknown): value is Record<string, unknown> {
   return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalidRequest(message: string): CustomError<ErrorCode> {
   return new CustomError({ message, statusCode: 400, code: "ERR_VALID" });
}

function unauthorized(): CustomError<ErrorCode> {
   return new CustomError({
      message: "Invalid email or password.",
      statusCode: 401,
      code: "ERR_AUTH",
   });
}

function parseCredentials(input: unknown): Credentials {
   if (
      !isRecord(input) ||
      typeof input.email !== "string" ||
      typeof input.password !== "string"
   ) {
      throw invalidRequest("Email and password are required.");
   }

   const email = input.email.trim().toLowerCase();
   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw invalidRequest("A valid email address is required.");
   }
   if (input.password.length < 8 || input.password.length > 128) {
      throw invalidRequest("Password must be between 8 and 128 characters.");
   }

   return { email, password: input.password };
}

function parseRegistration(input: unknown): Registration {
   const credentials = parseCredentials(input);
   if (
      !isRecord(input) ||
      typeof input.username !== "string" ||
      input.username.trim().length === 0 ||
      input.username.trim().length > 64
   ) {
      throw invalidRequest("Username must be between 1 and 64 characters.");
   }

   return { ...credentials, username: input.username.trim() };
}

function toPublicUser(user: User): PublicUser {
   return {
      _id: user._id,
      username: user.username,
      email: user.email,
   };
}

function hashToken(token: string): string {
   return createHash("sha256").update(token).digest("hex");
}

async function createAuthResponse(user: User): Promise<AuthResponse> {
   const token = randomBytes(32).toString("base64url");
   const createdAt = new Date();
   const expiresAt = new Date(createdAt.getTime() + sessionLifetimeMilliseconds);

   await sessionModel.createSession({
      _id: randomUUID(),
      userId: user._id,
      tokenHash: hashToken(token),
      expiresAt,
      createdAt,
   });

   return {
      token,
      tokenType: "Bearer",
      expiresAt,
      user: toPublicUser(user),
   };
}

async function register(input: unknown): Promise<AuthResponse> {
   const registration = parseRegistration(input);
   const user: User = {
      _id: randomUUID(),
      username: registration.username,
      email: registration.email,
      passwordHash: await argon2.hash(registration.password),
      role: "user",
      createdAt: new Date(),
   };

   try {
      await userModel.createUser(user);
   } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
         throw new CustomError({
            message: "An account with that email already exists.",
            statusCode: 409,
            code: "ERR_CONFLICT",
         });
      }
      throw error;
   }

   return createAuthResponse(user);
}

async function login(input: unknown): Promise<AuthResponse> {
   const credentials = parseCredentials(input);
   const user = await userModel.getUserByEmail(credentials.email);
   if (!user || !(await argon2.verify(user.passwordHash, credentials.password))) {
      throw unauthorized();
   }

   return createAuthResponse(user);
}

async function authenticate(token: string): Promise<AuthenticatedUser | null> {
   if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return null;
   }

   const session = await sessionModel.getValidSession(hashToken(token), new Date());
   if (!session) {
      return null;
   }

   const user = await userModel.getUserById(session.userId);
   return user ? { userId: user._id, username: user.username } : null;
}

async function revoke(token: string): Promise<void> {
   if (/^[A-Za-z0-9_-]{43}$/.test(token)) {
      await sessionModel.deleteSession(hashToken(token));
   }
}

export default {
   register,
   login,
   authenticate,
   revoke,
};
