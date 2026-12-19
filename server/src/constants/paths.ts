import path from "node:path";

// server/ lives as a sibling to anahit/, sasuntsi_davit/, etc. inside Anahit-Audio/
export const ANAHIT_AUDIO_ROOT = path.resolve(__dirname, "..", "..", "..");

export const STORY_DIRS = {
  anahit: path.join(ANAHIT_AUDIO_ROOT, "anahit"),
  sasuntsi_davit: path.join(ANAHIT_AUDIO_ROOT, "sasuntsi_davit"),
} as const;

export type StorySlug = keyof typeof STORY_DIRS;

export const AUDIO_MOUNT_PREFIX = "/audio" as const;
