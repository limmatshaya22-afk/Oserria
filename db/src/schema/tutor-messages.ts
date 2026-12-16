import { createInsertSchema } from "drizzle-zod";
import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { tutorConversationsTable } from "./tutor-conversations";

export type TutorSourceReference = {
  materialId: string;
  name: string;
};

export const tutorMessagesTable = pgTable(
  "tutor_messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => tutorConversationsTable.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull(),
    sources: jsonb("sources")
      .$type<TutorSourceReference[]>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("tutor_messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  ],
);

export const insertTutorMessageSchema = createInsertSchema(
  tutorMessagesTable,
).omit({ createdAt: true });

export type InsertTutorMessage = z.infer<typeof insertTutorMessageSchema>;
export type TutorMessage = typeof tutorMessagesTable.$inferSelect;
