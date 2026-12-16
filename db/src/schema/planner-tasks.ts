import { createInsertSchema } from "drizzle-zod";
import { boolean, index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const plannerTasksTable = pgTable(
  "planner_tasks",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    subjectId: text("subject_id"),
    title: text("title").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(30),
    completed: boolean("completed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("planner_tasks_user_scheduled_idx").on(table.userId, table.scheduledAt),
    index("planner_tasks_user_subject_idx").on(table.userId, table.subjectId),
  ],
);

export const insertPlannerTaskSchema = createInsertSchema(
  plannerTasksTable,
).omit({ createdAt: true, updatedAt: true });

export type InsertPlannerTask = z.infer<typeof insertPlannerTaskSchema>;
export type PlannerTask = typeof plannerTasksTable.$inferSelect;
