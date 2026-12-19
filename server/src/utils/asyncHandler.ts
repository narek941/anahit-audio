import type { NextFunction, Request, RequestHandler, Response } from "express";

// Express 4 does not forward rejected promises from async handlers to the
// error middleware; without this a failing DB call leaves the request hanging.
export const asyncHandler =
  <P = Record<string, string>>(
    handler: (req: Request<P>, res: Response, next: NextFunction) => Promise<void>
  ): RequestHandler<P> =>
  (req, res, next) => {
    handler(req, res, next).catch(next);
  };
