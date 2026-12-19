import { Router, type ErrorRequestHandler } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ValidationError } from "../utils/validation";
import { getRequiredUserId } from "../middleware/requireAuth";
import {
  ConflictError,
  createNfcFigure,
  deleteNfcFigure,
  listNfcFigures,
  parseCreateNfcFigureInput,
  parseUpdateNfcFigureInput,
  updateNfcFigure,
} from "../services/nfcFigures.service";

type IdParams = { readonly id: string };

// The family's physical figures (NFC tags) and which story each one plays.
export const nfcFiguresRouter = Router();

nfcFiguresRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await listNfcFigures(getRequiredUserId(req)));
  })
);

nfcFiguresRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { figure, replaced } = await createNfcFigure(
      getRequiredUserId(req),
      parseCreateNfcFigureInput(req.body)
    );
    res.status(replaced ? 200 : 201).json(figure);
  })
);

nfcFiguresRouter.patch(
  "/:id",
  asyncHandler<IdParams>(async (req, res) => {
    const figure = await updateNfcFigure(
      getRequiredUserId(req),
      req.params.id,
      parseUpdateNfcFigureInput(req.body)
    );
    if (!figure) {
      res.status(404).json({ error: "Figure not found" });
      return;
    }
    res.json(figure);
  })
);

nfcFiguresRouter.delete(
  "/:id",
  asyncHandler<IdParams>(async (req, res) => {
    const deleted = await deleteNfcFigure(getRequiredUserId(req), req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Figure not found" });
      return;
    }
    res.status(204).send();
  })
);

const errors: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }
  if (err instanceof ConflictError) {
    res.status(409).json({ error: err.message, existing: err.existing });
    return;
  }
  next(err);
};

nfcFiguresRouter.use(errors);
