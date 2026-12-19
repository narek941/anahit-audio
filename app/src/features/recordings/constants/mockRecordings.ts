import type { Recording } from "../../../types/recording.types";

// Mock only — no recording/upload pipeline exists yet (Phase 4: needs object
// storage). This seeds the screen so the feature's shape is visible.
export const MOCK_RECORDINGS: readonly Recording[] = [
  {
    id: "r1",
    title: "Goodnight, my star",
    kind: "lullaby",
    recordedBy: "Mom",
    durationLabel: "2:14",
    assignedFigureSlug: "anahit",
  },
  {
    id: "r2",
    title: "A message before school",
    kind: "voiceMessage",
    recordedBy: "Dad",
    durationLabel: "0:42",
    assignedFigureSlug: null,
  },
  {
    id: "r3",
    title: "The little fox and the moon",
    kind: "bedtimeStory",
    recordedBy: "Grandma",
    durationLabel: "4:03",
    assignedFigureSlug: "sasuntsi_davit",
  },
];
