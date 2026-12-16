import { createInsertSchema } from "drizzle-zod";
import { index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export type StudyActivityResults = Record<
  "multiple-choice" | "true-false" | "flashcards",
  { completed: boolean; correct: boolean | null }
>;

export const studySessionsTable = pgTable(
  "study_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    subjectId: text("subject_id").notNull(),
    unitId: text("unit_id").notNull(),
    topicId: text("topic_id").notNull(),
    activityResults: jsonb("activity_results")
      .$type<StudyActivityResults>()
      .notNull(),
    completedCount: integer("completed_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("study_sessions_user_created_idx").on(table.userId, table.createdAt),
    index("study_sessions_user_subject_idx").on(table.userId, table.subjectId),
  ],
);

export const insertStudySessionSchema = createInsertSchema(
  studySessionsTable,
).omit({ createdAt: true });

export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type StudySession = typeof studySessionsTable.$inferSelect;
