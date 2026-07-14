CREATE TYPE "public"."timetable_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TABLE "timetable" (
	"id" text PRIMARY KEY NOT NULL,
	"class_id" text NOT NULL,
	"module_id" text NOT NULL,
	"teacher_id" text NOT NULL,
	"room_id" text NOT NULL,
	"day_of_week" integer NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"recurring" boolean DEFAULT true NOT NULL,
	"effective_from" text NOT NULL,
	"effective_to" text,
	"status" timetable_status DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "timetable" ADD CONSTRAINT "timetable_class_id_class_groups_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timetable" ADD CONSTRAINT "timetable_module_id_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timetable" ADD CONSTRAINT "timetable_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timetable" ADD CONSTRAINT "timetable_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE no action ON UPDATE no action;