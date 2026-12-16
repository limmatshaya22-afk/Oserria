import { createInsertSchema } from "drizzle-zod";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const studentProfilesTable = pgTable("student_profiles", {
  userId: text("user_id").primaryKey(),
  displayName: text("display_name"),
  theme: text("theme").notNull().default("oserria"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertStudentProfileSchema = createInsertSchema(
  studentProfilesTable,
).omit({ createdAt: true, updatedAt: true });

export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfile = typeof studentProfilesTable.$inferSelect;
