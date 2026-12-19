import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import express, { type Express } from "express";
import { healthRouter } from "./routes/health.routes";
import { figuresRouter } from "./routes/figures.routes";
import { childProfilesRouter } from "./routes/childProfiles.routes";
import { parentalSettingsRouter } from "./routes/parentalSettings.routes";
import { audioStaticGuard } from "./middleware/audioStaticGuard";
import { requireAuth, type UserIdResolver } from "./middleware/requireAuth";
import { errorHandler } from "./middleware/errorHandler";
import { boxDeviceRouter } from "./routes/boxDevice.routes";
import { boxesRouter } from "./routes/boxes.routes";
import { nfcFiguresRouter } from "./routes/nfcFigures.routes";

type CreateAppOptions = {
  // Tests replace Clerk with a stub that reads the user id from the request.
  readonly resolveUserId?: UserIdResolver;
};

export const createApp = (options: CreateAppOptions = {}): Express => {
  const app = express();

  // Local dev only: the mobile app (web/simulator/device) is always a
  // different origin from this API, so every request needs CORS enabled.
  // Expose-Headers is required for cross-origin <audio>/<video> elements to
  // correctly handle ranged (seek) responses — without it the browser's media
  // engine can't see Content-Range/Accept-Ranges and rejects the source entirely.
  app.use(
    cors({
      exposedHeaders: ["Content-Range", "Content-Length", "Accept-Ranges"],
    })
  );

  app.use(express.json({ limit: "100kb" }));

  // Box firmware API: authenticated by per-box token, not Clerk, so it is
  // mounted before clerkMiddleware.
  app.use("/box-api/v1", boxDeviceRouter);

  // Attaches auth state to req.auth without rejecting unauthenticated
  // requests — catalog browsing and audio preview stay public. Individual
  // routers opt into the requireAuth gate explicitly.
  if (options.resolveUserId) {
    app.locals["resolveUserId"] = options.resolveUserId;
  } else {
    app.use(clerkMiddleware());
  }

  app.use("/api/health", healthRouter);
  app.use("/api/figures", figuresRouter);
  app.use("/audio/:storySlug", audioStaticGuard);
  app.use("/api/children", requireAuth, childProfilesRouter);
  app.use("/api/children/:childId/settings", requireAuth, parentalSettingsRouter);
  app.use("/api/boxes", requireAuth, boxesRouter);
  app.use("/api/nfc-figures", requireAuth, nfcFiguresRouter);

  app.use(errorHandler);

  return app;
};
