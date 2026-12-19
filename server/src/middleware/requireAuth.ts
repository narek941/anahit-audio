import { getAuth } from "@clerk/express";
import type { NextFunction, Request, RequestHandler, Response } from "express";

export type UserIdResolver = (req: Request) => string | null;

const clerkUserId: UserIdResolver = (req) => getAuth(req).userId;

// createApp({ resolveUserId }) can swap Clerk out (tests); production uses Clerk.
const resolveUserId = (req: Request): string | null => {
  const resolver = req.app.locals["resolveUserId"] as UserIdResolver | undefined;
  return (resolver ?? clerkUserId)(req);
};

// clerkMiddleware() (mounted globally) never rejects unauthenticated requests —
// that's what keeps catalog browsing public. This is the explicit gate applied
// only to account-scoped routers.
export const requireAuth: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const userId = resolveUserId(req);

  if (!userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  next();
};

// For use inside routes already behind requireAuth — narrows the type without
// an unsafe cast. Throwing here (rather than assuming) protects against the
// middleware ever being removed from a route by mistake.
export const getRequiredUserId = (req: Request): string => {
  const userId = resolveUserId(req);

  if (!userId) {
    throw new Error("getRequiredUserId called without requireAuth in the middleware chain");
  }

  return userId;
};
