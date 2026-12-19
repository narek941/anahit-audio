import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const childrenProfiles = pgTable(
  "children_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentUserId: text("parent_user_id").notNull(),
    displayName: text("display_name").notNull(),
    birthYear: integer("birth_year"),
    avatarColor: text("avatar_color"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("children_profiles_parent_user_id_idx").on(table.parentUserId)]
);

export const parentalSettings = pgTable("parental_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  childProfileId: uuid("child_profile_id")
    .notNull()
    .unique()
    .references(() => childrenProfiles.id, { onDelete: "cascade" }),
  volumeLimitPercent: integer("volume_limit_percent").notNull().default(100),
  sleepTimerMinutes: integer("sleep_timer_minutes"),
  dailyListeningLimitMinutes: integer("daily_listening_limit_minutes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// NFC story box: boxes, physical figures (NFC tags), figure -> story links.
// Cloud is the source of truth; a box pulls its manifest and caches audio.
// ---------------------------------------------------------------------------

export const boxes = pgTable(
  "boxes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerUserId: text("owner_user_id").notNull(),
    name: text("name").notNull(),
    // Hardware serial reported by the firmware at registration.
    hardwareId: text("hardware_id").notNull().unique(),
    // sha256 of the per-box bearer token. The plain token is shown to the box
    // once, at registration, and never stored.
    tokenHash: text("token_hash").notNull().unique(),
    firmwareVersion: text("firmware_version"),
    batteryPercent: integer("battery_percent"),
    storageFreeMb: integer("storage_free_mb"),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    // Parental controls, delivered to the box in the manifest.
    volumeCapPercent: integer("volume_cap_percent").notNull().default(70),
    sleepTimerMinutes: integer("sleep_timer_minutes"),
    quietHoursStart: text("quiet_hours_start"), // "HH:MM", box local time
    quietHoursEnd: text("quiet_hours_end"),
    stopAfterStory: boolean("stop_after_story").notNull().default(false),
    // Bumped on every change that affects the manifest; the box reports the
    // version it has applied, which drives the sync status chip.
    manifestVersion: integer("manifest_version").notNull().default(1),
    syncedManifestVersion: integer("synced_manifest_version").notNull().default(0),
    lastTagUid: text("last_tag_uid"),
    lastTagSeenAt: timestamp("last_tag_seen_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("boxes_owner_user_id_idx").on(table.ownerUserId)]
);

export const boxPairingCodes = pgTable(
  "box_pairing_codes",
  {
    code: text("code").primaryKey(),
    ownerUserId: text("owner_user_id").notNull(),
    boxName: text("box_name").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    // Set once a box has registered with this code; the app polls for it.
    boxId: uuid("box_id").references(() => boxes.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("box_pairing_codes_owner_user_id_idx").on(table.ownerUserId)]
);

export const nfcFigures = pgTable(
  "nfc_figures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerUserId: text("owner_user_id").notNull(),
    // NFC tag UID, upper-case hex without separators.
    tagUid: text("tag_uid").notNull(),
    name: text("name").notNull(),
    photoUrl: text("photo_url"),
    // Catalog story (server/src/data/catalog.ts slug) this figure plays.
    storySlug: text("story_slug"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("nfc_figures_owner_tag_uid_idx").on(table.ownerUserId, table.tagUid),
  ]
);

export const playbackPositions = pgTable(
  "playback_positions",
  {
    boxId: uuid("box_id")
      .notNull()
      .references(() => boxes.id, { onDelete: "cascade" }),
    figureId: uuid("figure_id")
      .notNull()
      .references(() => nfcFigures.id, { onDelete: "cascade" }),
    trackNumber: integer("track_number").notNull(),
    positionSeconds: integer("position_seconds").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.boxId, table.figureId] })]
);

export const listeningEvents = pgTable(
  "listening_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boxId: uuid("box_id")
      .notNull()
      .references(() => boxes.id, { onDelete: "cascade" }),
    figureId: uuid("figure_id").references(() => nfcFigures.id, { onDelete: "set null" }),
    tagUid: text("tag_uid").notNull(),
    storySlug: text("story_slug"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("listening_events_box_id_idx").on(table.boxId, table.createdAt)]
);
