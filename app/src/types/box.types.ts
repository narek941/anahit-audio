// Mirrors server/src/types/box.types.ts — keep the two in sync.
export type SyncStatus = "up_to_date" | "syncing" | "offline" | "never_connected";

export type Box = {
  readonly id: string;
  readonly name: string;
  readonly firmwareVersion: string | null;
  readonly batteryPercent: number | null;
  readonly storageFreeMb: number | null;
  readonly lastSeenAt: string | null;
  readonly isOnline: boolean;
  readonly syncStatus: SyncStatus;
  readonly settings: BoxSettings;
  readonly createdAt: string;
};

export type BoxSettings = {
  readonly volumeCapPercent: number;
  readonly sleepTimerMinutes: number | null;
  readonly quietHoursStart: string | null;
  readonly quietHoursEnd: string | null;
  readonly stopAfterStory: boolean;
};

export type UpdateBoxInput = Partial<BoxSettings> & { readonly name?: string };

export type PairingCode = {
  readonly code: string;
  readonly boxName: string;
  readonly expiresAt: string;
  readonly boxId: string | null;
};

export type NfcFigure = {
  readonly id: string;
  readonly tagUid: string;
  readonly name: string;
  readonly photoUrl: string | null;
  readonly storySlug: string | null;
  readonly storyTitle: string | null;
  readonly createdAt: string;
};

export type CreateNfcFigureInput = {
  readonly tagUid: string;
  readonly name: string;
  readonly storySlug: string | null;
  readonly photoUrl?: string | null;
  // When the tag is already registered: false -> conflict, true -> relink it.
  readonly replace?: boolean;
};

export type UpdateNfcFigureInput = {
  readonly name?: string;
  readonly storySlug?: string | null;
  readonly photoUrl?: string | null;
};

export type LastTag = {
  readonly tagUid: string | null;
  readonly seenAt: string | null;
  readonly figure: NfcFigure | null;
};

export type ManifestTrack = {
  readonly number: number;
  readonly title: string;
  readonly url: string;
  // Changes whenever the file changes; the box re-downloads on mismatch.
  // null when the file is missing on the server.
  readonly version: string | null;
  readonly sizeBytes: number | null;
};

export type ManifestEntry = {
  readonly tagUid: string;
  readonly figureName: string;
  readonly storySlug: string;
  readonly storyTitle: string;
  readonly tracks: readonly ManifestTrack[];
  readonly resume: { readonly trackNumber: number; readonly positionSeconds: number } | null;
};

export type BoxManifest = {
  readonly boxId: string;
  readonly version: number;
  readonly settings: BoxSettings;
  readonly entries: readonly ManifestEntry[];
};

export type ListeningHistoryItem = {
  readonly at: string;
  readonly tagUid: string;
  readonly storySlug: string | null;
  readonly storyTitle: string | null;
  readonly figureName: string | null;
};
