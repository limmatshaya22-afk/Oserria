import { createInsertSchema } from "drizzle-zod";
import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { subjectsTable } from "./subjects";

export const studyMaterialsTable = pgTable(
  "study_materials",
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
    extractedText: text("extracted_text"),
    status: text("status").notNull().default("uploaded"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("study_materials_subject_id_idx").on(table.subjectId),
    index("study_materials_user_id_idx").on(table.userId),
  ],
);

export const insertStudyMaterialSchema = createInsertSchema(
  studyMaterialsTable,
).omit({ createdAt: true });

export type InsertStudyMaterial = z.infer<typeof insertStudyMaterialSchema>;
export type StudyMaterial = typeof studyMaterialsTable.$inferSelect;
