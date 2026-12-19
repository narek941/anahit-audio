import express, { type RequestHandler } from "express";
import { STORY_DIRS, type StorySlug } from "../constants/paths";

// Only allow requests for a final rendered mp3 — either an episode file inside
// ep0N/, or a top-level <StoryName>_FULL.mp3 — never the pipeline's intermediate
// artifacts (lines/, concat.txt, music_looped.mp3, config.py) that live alongside
// them in the same story folder.
const ALLOWED_AUDIO_PATH = /^\/(ep\d{2}\/[^/]+\.mp3|[^/]+_FULL\.mp3)$/;

const isKnownStorySlug = (value: string): value is StorySlug =>
  Object.prototype.hasOwnProperty.call(STORY_DIRS, value);

export const audioStaticGuard: RequestHandler = (req, res, next) => {
  const storySlug = req.params["storySlug"];

  if (!storySlug || !isKnownStorySlug(storySlug)) {
    res.status(404).json({ error: "Unknown story" });
    return;
  }

  if (!ALLOWED_AUDIO_PATH.test(req.path)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  express.static(STORY_DIRS[storySlug])(req, res, next);
};
