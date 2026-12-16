import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { subjectsTable } from "./subjects";

export const pendingUploadsTable = pgTable(
  "pending_uploads",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjectsTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    size: integer("size").notNull(),
    contentType: text("content_type").notNull(),
    objectPath: text("object_path").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("pending_uploads_subject_id_idx").on(table.subjectId),
    index("pending_uploads_user_id_idx").on(table.userId),
  ],
);

export const insertPendingUploadSchema = createInsertSchema(
  pendingUploadsTable,
).omit({ createdAt: true });

export type InsertPendingUpload = z.infer<typeof insertPendingUploadSchema>;
export type PendingUpload = typeof pendingUploadsTable.$inferSelect;
