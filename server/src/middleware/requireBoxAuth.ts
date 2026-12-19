import type { NextFunction, Request, Response } from "express";
import { findBoxByToken, type BoxRow } from "../services/boxDevice.service";

declare module "express-serve-static-core" {
  interface Request {
    box?: BoxRow;
  }
}

// Every box endpoint except /register needs the per-box bearer token issued
// at pairing. Unknown or revoked tokens get 401: the firmware treats that as
// "unpaired" and goes back to pairing mode.
export const requireBoxAuth = (req: Request, res: Response, next: NextFunction): void => {
  const header = req.header("authorization") ?? "";
  const match = /^Bearer (.+)$/.exec(header);
  if (!match?.[1]) {
    res.status(401).json({ error: "Box token required" });
    return;
  }

  findBoxByToken(match[1])
    .then((box) => {
      if (!box) {
        res.status(401).json({ error: "Unknown box token" });
        return;
      }
      req.box = box;
      next();
    })
    .catch(next);
};

export const getRequiredBox = (req: Request): BoxRow => {
  if (!req.box) throw new Error("getRequiredBox called without requireBoxAuth");
  return req.box;
};
