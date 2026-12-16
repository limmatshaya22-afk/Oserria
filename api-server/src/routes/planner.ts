import { randomUUID } from "node:crypto";
import {
  CreatePlannerTaskBody,
  CreatePlannerTaskResponse,
  DeletePlannerTaskParams,
  GetPlannerTasksResponse,
  UpdatePlannerTaskBody,
  UpdatePlannerTaskParams,
  UpdatePlannerTaskResponse,
} from "@workspace/api-zod";
import { db, plannerTasksTable, subjectsTable } from "@workspace/db";
import { and, asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();
const builtInSubjectIds = new Set([
  "programming",
  "financial-reporting",
  "macroeconomics",
  "management",
]);

function getUserId(res: Parameters<typeof requireAuth>[1]) {
  return res.locals.userId as string;
}

async function ownsSubject(userId: string, subjectId: string) {
  if (builtInSubjectIds.has(subjectId)) return true;

  const [subject] = await db
    .select({ id: subjectsTable.id })
    .from(subjectsTable)
    .where(
      and(
        eq(subjectsTable.id, subjectId),
        eq(subjectsTable.userId, userId),
      ),
    )
    .limit(1);
  return Boolean(subject);
}

router.get("/planner/tasks", requireAuth, async (_req, res) => {
  const tasks = await db
    .select()
    .from(plannerTasksTable)
    .where(eq(plannerTasksTable.userId, getUserId(res)))
    .orderBy(asc(plannerTasksTable.scheduledAt));

  res.json(GetPlannerTasksResponse.parse(tasks));
});

router.post("/planner/tasks", requireAuth, async (req, res) => {
  const parsed = CreatePlannerTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid planner task" });
    return;
  }

  const userId = getUserId(res);
  const subjectId = parsed.data.subjectId ?? null;
  if (subjectId && !(await ownsSubject(userId, subjectId))) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const [task] = await db
    .insert(plannerTasksTable)
    .values({
      id: randomUUID(),
      userId,
      subjectId,
      title: parsed.data.title.trim(),
      scheduledAt: parsed.data.scheduledAt,
      durationMinutes: parsed.data.durationMinutes,
      completed: false,
    })
    .returning();

  res.status(201).json(CreatePlannerTaskResponse.parse(task));
});

router.patch("/planner/tasks/:taskId", requireAuth, async (req, res) => {
  const parsedParams = UpdatePlannerTaskParams.safeParse(req.params);
  const parsedBody = UpdatePlannerTaskBody.safeParse(req.body);
  if (!parsedParams.success || !parsedBody.success) {
    res.status(400).json({ error: "Invalid planner task" });
    return;
  }

  const userId = getUserId(res);
  const input = parsedBody.data;
  if (
    input.subjectId &&
    !(await ownsSubject(userId, input.subjectId))
  ) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const update: {
    subjectId?: string | null;
    title?: string;
    scheduledAt?: Date;
    durationMinutes?: number;
    completed?: boolean;
    updatedAt: Date;
  } = { updatedAt: new Date() };

  if (input.subjectId !== undefined) update.subjectId = input.subjectId;
  if (input.title !== undefined) update.title = input.title.trim();
  if (input.scheduledAt !== undefined) update.scheduledAt = input.scheduledAt;
  if (input.durationMinutes !== undefined) {
    update.durationMinutes = input.durationMinutes;
  }
  if (input.completed !== undefined) update.completed = input.completed;

  const [task] = await db
    .update(plannerTasksTable)
    .set(update)
    .where(
      and(
        eq(plannerTasksTable.id, parsedParams.data.taskId),
        eq(plannerTasksTable.userId, userId),
      ),
    )
    .returning();

  if (!task) {
    res.status(404).json({ error: "Planner task not found" });
    return;
  }

  res.json(UpdatePlannerTaskResponse.parse(task));
});

router.delete("/planner/tasks/:taskId", requireAuth, async (req, res) => {
  const parsedParams = DeletePlannerTaskParams.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(404).json({ error: "Planner task not found" });
    return;
  }

  const [task] = await db
    .delete(plannerTasksTable)
    .where(
      and(
        eq(plannerTasksTable.id, parsedParams.data.taskId),
        eq(plannerTasksTable.userId, getUserId(res)),
      ),
    )
    .returning({ id: plannerTasksTable.id });

  if (!task) {
    res.status(404).json({ error: "Planner task not found" });
    return;
  }

  res.status(204).end();
});

export default router;
