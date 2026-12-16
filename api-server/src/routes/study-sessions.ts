import { randomUUID } from "node:crypto";
import {
  CreateStudySessionBody,
  CreateStudySessionResponse,
  GetStudySessionsResponse,
} from "@workspace/api-zod";
import { db, studySessionsTable, subjectsTable } from "@workspace/db";
import { and, desc, eq } from "drizzle-orm";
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

router.get("/study-sessions", requireAuth, async (_req, res) => {
  const sessions = await db
    .select()
    .from(studySessionsTable)
    .where(eq(studySessionsTable.userId, getUserId(res)))
    .orderBy(desc(studySessionsTable.createdAt))
    .limit(100);

  res.json(GetStudySessionsResponse.parse(sessions));
});

router.post("/study-sessions", requireAuth, async (req, res) => {
  const parsed = CreateStudySessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid study session" });
    return;
  }

  const userId = getUserId(res);
  if (!builtInSubjectIds.has(parsed.data.subjectId)) {
    const [subject] = await db
      .select({ id: subjectsTable.id })
      .from(subjectsTable)
      .where(
        and(
          eq(subjectsTable.id, parsed.data.subjectId),
          eq(subjectsTable.userId, userId),
        ),
      )
      .limit(1);

    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }
  }

  const calculatedCompletedCount = Object.values(
    parsed.data.activityResults,
  ).filter((result) => result.completed).length;
  if (calculatedCompletedCount !== parsed.data.completedCount) {
    res.status(400).json({ error: "Invalid study session results" });
    return;
  }

  const [session] = await db
    .insert(studySessionsTable)
    .values({
      id: randomUUID(),
      userId,
      subjectId: parsed.data.subjectId,
      unitId: parsed.data.unitId,
      topicId: parsed.data.topicId,
      activityResults: parsed.data.activityResults,
      completedCount: calculatedCompletedCount,
    })
    .returning();

  res.status(201).json(CreateStudySessionResponse.parse(session));
});

export default router;
