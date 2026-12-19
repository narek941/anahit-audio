import { Router, type ErrorRequestHandler } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ValidationError } from "../utils/validation";
import { getRequiredUserId } from "../middleware/requireAuth";
import {
  createPairingCode,
  deleteBox,
  getBox,
  getLastTag,
  getListeningHistory,
  getPairingCode,
  listBoxes,
  parseUpdateBoxInput,
  updateBox,
} from "../services/boxes.service";

type IdParams = { readonly id: string };
type CodeParams = { readonly code: string };

export const boxesRouter = Router();

boxesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await listBoxes(getRequiredUserId(req)));
  })
);

// Step 1 of pairing: the app asks for a code, then hands it (with the home
// Wi-Fi credentials) to the box over BLE or the box's setup access point.
boxesRouter.post(
  "/pairing-codes",
  asyncHandler(async (req, res) => {
    const rawName = req.body?.boxName;
    const boxName = typeof rawName === "string" && rawName.trim() ? rawName.trim().slice(0, 60) : "Story box";
    res.status(201).json(await createPairingCode(getRequiredUserId(req), boxName));
  })
);

// Step 2: the app polls until boxId is set, i.e. the box has registered.
boxesRouter.get(
  "/pairing-codes/:code",
  asyncHandler<CodeParams>(async (req, res) => {
    const code = await getPairingCode(getRequiredUserId(req), req.params.code);
    if (!code) {
      res.status(404).json({ error: "Pairing code not found" });
      return;
    }
    res.json(code);
  })
);

boxesRouter.get(
  "/:id",
  asyncHandler<IdParams>(async (req, res) => {
    const box = await getBox(getRequiredUserId(req), req.params.id);
    if (!box) {
      res.status(404).json({ error: "Box not found" });
      return;
    }
    res.json(box);
  })
);

boxesRouter.patch(
  "/:id",
  asyncHandler<IdParams>(async (req, res) => {
    const box = await updateBox(getRequiredUserId(req), req.params.id, parseUpdateBoxInput(req.body));
    if (!box) {
      res.status(404).json({ error: "Box not found" });
      return;
    }
    res.json(box);
  })
);

boxesRouter.delete(
  "/:id",
  asyncHandler<IdParams>(async (req, res) => {
    const deleted = await deleteBox(getRequiredUserId(req), req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Box not found" });
      return;
    }
    res.status(204).send();
  })
);

boxesRouter.get(
  "/:id/last-tag",
  asyncHandler<IdParams>(async (req, res) => {
    const since = typeof req.query["since"] === "string" ? new Date(req.query["since"]) : null;
    const result = await getLastTag(
      getRequiredUserId(req),
      req.params.id,
      since && !Number.isNaN(since.getTime()) ? since : null
    );
    if (!result) {
      res.status(404).json({ error: "Box not found" });
      return;
    }
    res.json(result);
  })
);

boxesRouter.get(
  "/:id/history",
  asyncHandler<IdParams>(async (req, res) => {
    const history = await getListeningHistory(getRequiredUserId(req), req.params.id);
    if (!history) {
      res.status(404).json({ error: "Box not found" });
      return;
    }
    res.json(history);
  })
);

const errors: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  next(err);
};

boxesRouter.use(errors);
