CREATE TABLE "box_pairing_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"owner_user_id" text NOT NULL,
	"box_name" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"box_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "boxes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" text NOT NULL,
	"name" text NOT NULL,
	"hardware_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"firmware_version" text,
	"battery_percent" integer,
	"storage_free_mb" integer,
	"last_seen_at" timestamp with time zone,
	"volume_cap_percent" integer DEFAULT 70 NOT NULL,
	"sleep_timer_minutes" integer,
	"quiet_hours_start" text,
	"quiet_hours_end" text,
	"stop_after_story" boolean DEFAULT false NOT NULL,
	"manifest_version" integer DEFAULT 1 NOT NULL,
	"synced_manifest_version" integer DEFAULT 0 NOT NULL,
	"last_tag_uid" text,
	"last_tag_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "boxes_hardware_id_unique" UNIQUE("hardware_id"),
	CONSTRAINT "boxes_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "listening_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"box_id" uuid NOT NULL,
	"figure_id" uuid,
	"tag_uid" text NOT NULL,
	"story_slug" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nfc_figures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" text NOT NULL,
	"tag_uid" text NOT NULL,
	"name" text NOT NULL,
	"photo_url" text,
	"story_slug" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "playback_positions" (
	"box_id" uuid NOT NULL,
	"figure_id" uuid NOT NULL,
	"track_number" integer NOT NULL,
	"position_seconds" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "playback_positions_box_id_figure_id_pk" PRIMARY KEY("box_id","figure_id")
);
--> statement-breakpoint
ALTER TABLE "box_pairing_codes" ADD CONSTRAINT "box_pairing_codes_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listening_events" ADD CONSTRAINT "listening_events_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listening_events" ADD CONSTRAINT "listening_events_figure_id_nfc_figures_id_fk" FOREIGN KEY ("figure_id") REFERENCES "public"."nfc_figures"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playback_positions" ADD CONSTRAINT "playback_positions_box_id_boxes_id_fk" FOREIGN KEY ("box_id") REFERENCES "public"."boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "playback_positions" ADD CONSTRAINT "playback_positions_figure_id_nfc_figures_id_fk" FOREIGN KEY ("figure_id") REFERENCES "public"."nfc_figures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "box_pairing_codes_owner_user_id_idx" ON "box_pairing_codes" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "boxes_owner_user_id_idx" ON "boxes" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "listening_events_box_id_idx" ON "listening_events" USING btree ("box_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "nfc_figures_owner_tag_uid_idx" ON "nfc_figures" USING btree ("owner_user_id","tag_uid");