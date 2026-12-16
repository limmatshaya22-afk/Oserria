import { createInsertSchema } from "drizzle-zod";
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const tutorConversationsTable = pgTable(
  "tutor_conversations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    subjectId: text("subject_id"),
    title: text("title").notNull().default("New conversation"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("tutor_conversations_user_updated_idx").on(
      table.userId,
      table.updatedAt,
    ),
    index("tutor_conversations_subject_idx").on(table.subjectId),
  ],
);

export const insertTutorConversationSchema = createInsertSchema(
  tutorConversationsTable,
).omit({ createdAt: true, updatedAt: true });

export type InsertTutorConversation = z.infer<
  typeof insertTutorConversationSchema
>;
export type TutorConversation = typeof tutorConversationsTable.$inferSelect;
