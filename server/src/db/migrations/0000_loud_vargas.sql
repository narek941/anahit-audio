CREATE TABLE "children_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_user_id" text NOT NULL,
	"display_name" text NOT NULL,
	"birth_year" integer,
	"avatar_color" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parental_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"child_profile_id" uuid NOT NULL,
	"volume_limit_percent" integer DEFAULT 100 NOT NULL,
	"sleep_timer_minutes" integer,
	"daily_listening_limit_minutes" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "parental_settings_child_profile_id_unique" UNIQUE("child_profile_id")
);
--> statement-breakpoint
ALTER TABLE "parental_settings" ADD CONSTRAINT "parental_settings_child_profile_id_children_profiles_id_fk" FOREIGN KEY ("child_profile_id") REFERENCES "public"."children_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "children_profiles_parent_user_id_idx" ON "children_profiles" USING btree ("parent_user_id");