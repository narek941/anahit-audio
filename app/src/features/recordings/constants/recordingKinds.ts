import type { RecordingKind } from "../../../types/recording.types";

export const RECORDING_KIND_LABELS: Record<RecordingKind, string> = {
  bedtimeStory: "Bedtime story",
  readAloud: "Read-aloud book",
  lullaby: "Lullaby",
  voiceMessage: "Voice message",
} as const;
