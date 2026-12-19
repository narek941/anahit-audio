export type RecordingKind = "bedtimeStory" | "readAloud" | "lullaby" | "voiceMessage";

export type Recording = {
  readonly id: string;
  readonly title: string;
  readonly kind: RecordingKind;
  readonly recordedBy: string;
  readonly durationLabel: string;
  readonly assignedFigureSlug: string | null;
};
