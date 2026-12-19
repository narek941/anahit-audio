import { Router, type ErrorRequestHandler } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ValidationError } from "../utils/validation";
import { getRequiredBox, requireBoxAuth } from "../middleware/requireBoxAuth";
import {
  buildManifest,
  PairingError,
  parseHeartbeatInput,
  parseRegisterInput,
  recordHeartbeat,
  recordTagScan,
  registerBox,
  savePlaybackPosition,
} from "../services/boxDevice.service";

// API used by the box firmware (and server/scripts/box-simulator.ts).
// Mounted at /box-api/v1, outside Clerk: boxes authenticate with their own token.
export const boxDeviceRouter = Router();

boxDeviceRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const result = await registerBox(parseRegisterInput(req.body));
    res.status(201).json(result);
  })
);

boxDeviceRouter.use(requireBoxAuth);

boxDeviceRouter.post(
  "/heartbeat",
  asyncHandler(async (req, res) => {
    const result = await recordHeartbeat(getRequiredBox(req), parseHeartbeatInput(req.body));
    res.json(result);
  })
);

boxDeviceRouter.get(
  "/manifest",
  asyncHandler(async (req, res) => {
    res.json(await buildManifest(getRequiredBox(req)));
  })
);

boxDeviceRouter.post(
  "/tag",
  asyncHandler(async (req, res) => {
    res.json(await recordTagScan(getRequiredBox(req), req.body?.uid));
  })
);

boxDeviceRouter.put(
  "/position",
  asyncHandler(async (req, res) => {
    const saved = await savePlaybackPosition(getRequiredBox(req), req.body);
    if (!saved) {
      res.status(404).json({ error: "Unknown figure" });
      return;
    }
    res.status(204).send();
  })
);

const boxErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  if (err instanceof PairingError) {
    res.status(403).json({ error: err.message });
    return;
  }
  next(err);
};

boxDeviceRouter.use(boxErrors);
