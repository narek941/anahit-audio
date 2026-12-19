import { Router } from "express";
import { getRequiredUserId } from "../middleware/requireAuth";
import {
  createChildProfile,
  deleteChildProfile,
  getChildProfile,
  listChildProfiles,
} from "../services/childProfiles.service";

export const childProfilesRouter = Router();

childProfilesRouter.get("/", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const profiles = await listChildProfiles(parentUserId);
  res.json(profiles);
});

childProfilesRouter.post("/", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const { displayName, birthYear, avatarColor } = req.body ?? {};

  if (typeof displayName !== "string" || displayName.trim().length === 0) {
    res.status(400).json({ error: "displayName is required" });
    return;
  }

  const profile = await createChildProfile(parentUserId, { displayName, birthYear, avatarColor });
  res.status(201).json(profile);
});

childProfilesRouter.get("/:id", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const profile = await getChildProfile(parentUserId, req.params["id"] ?? "");

  if (!profile) {
    res.status(404).json({ error: "Child profile not found" });
    return;
  }

  res.json(profile);
});

childProfilesRouter.delete("/:id", async (req, res) => {
  const parentUserId = getRequiredUserId(req);
  const deleted = await deleteChildProfile(parentUserId, req.params["id"] ?? "");

  if (!deleted) {
    res.status(404).json({ error: "Child profile not found" });
    return;
  }

  res.status(204).send();
});
