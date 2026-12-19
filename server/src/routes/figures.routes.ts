import { Router } from "express";
import { getAllFigures, getFigureBySlug } from "../services/figures.service";

export const figuresRouter = Router();

figuresRouter.get("/", (_req, res) => {
  res.json(getAllFigures());
});

figuresRouter.get("/:slug", (req, res) => {
  const figure = getFigureBySlug(req.params["slug"] ?? "");

  if (!figure) {
    res.status(404).json({ error: "Figure not found" });
    return;
  }

  res.json(figure);
});
