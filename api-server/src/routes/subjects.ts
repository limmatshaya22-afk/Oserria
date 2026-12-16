import { randomUUID } from "node:crypto";
import {
  CreateSubjectBody,
  CreateSubjectMaterialBody,
  CreateSubjectMaterialResponse,
  CreateSubjectResponse,
  DeleteSubjectMaterialParams,
  DeleteSubjectParams,
  GetSubjectMaterialsParams,
  GetSubjectMaterialsResponse,
  GetSubjectParams,
  GetSubjectResponse,
  GetSubjectsResponse,
  UpdateSubjectBody,
  UpdateSubjectParams,
  UpdateSubjectResponse,
} from "@workspace/api-zod";
import {
  db,
  pendingUploadsTable,
  studyMaterialsTable,
  subjectsTable,
} from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  ObjectNotFoundError,
  ObjectStorageService,
} from "../lib/objectStorage";
import { extractMaterialText } from "../lib/materialText";
import { setObjectAclPolicy } from "../lib/objectAcl";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();
const objectStorage = new ObjectStorageService();

function getUserId(res: Parameters<typeof requireAuth>[1]) {
  return res.locals.userId as string;
}

async function deleteStoredObject(objectPath: string) {
  try {
    const file = await objectStorage.getObjectEntityFile(objectPath);
    await file.delete({ ignoreNotFound: true });
  } catch (error) {
    if (!(error instanceof ObjectNotFoundError)) throw error;
  }
}

router.get("/subjects", requireAuth, async (_req, res) => {
  const rows = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.userId, getUserId(res)))
    .orderBy(subjectsTable.createdAt);

  res.json(GetSubjectsResponse.parse(rows));
});

router.post("/subjects", requireAuth, async (req, res) => {
  const parsed = CreateSubjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid subject data" });
    return;
  }

  const [subject] = await db
    .insert(subjectsTable)
    .values({
      id: randomUUID(),
      userId: getUserId(res),
      name: parsed.data.name.trim(),
      code: parsed.data.code?.trim() ?? "",
    })
    .returning();

  res.status(201).json(CreateSubjectResponse.parse(subject));
});

router.get("/subjects/:subjectId", requireAuth, async (req, res) => {
  const parsedParams = GetSubjectParams.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const [subject] = await db
    .select()
    .from(subjectsTable)
    .where(
      and(
        eq(subjectsTable.id, parsedParams.data.subjectId),
        eq(subjectsTable.userId, getUserId(res)),
      ),
    )
    .limit(1);

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  res.json(GetSubjectResponse.parse(subject));
});

router.patch("/subjects/:subjectId", requireAuth, async (req, res) => {
  const parsedParams = UpdateSubjectParams.safeParse(req.params);
  const parsedBody = UpdateSubjectBody.safeParse(req.body);
  if (!parsedParams.success || !parsedBody.success) {
    res.status(400).json({ error: "Invalid subject data" });
    return;
  }

  const update: { name?: string; code?: string; updatedAt: Date } = {
    updatedAt: new Date(),
  };
  if (parsedBody.data.name !== undefined) {
    update.name = parsedBody.data.name.trim();
  }
  if (parsedBody.data.code !== undefined) {
    update.code = parsedBody.data.code.trim();
  }

  const [subject] = await db
    .update(subjectsTable)
    .set(update)
    .where(
      and(
        eq(subjectsTable.id, parsedParams.data.subjectId),
        eq(subjectsTable.userId, getUserId(res)),
      ),
    )
    .returning();

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  res.json(UpdateSubjectResponse.parse(subject));
});

router.delete("/subjects/:subjectId", requireAuth, async (req, res) => {
  const parsedParams = DeleteSubjectParams.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const userId = getUserId(res);
  const [subject] = await db
    .select()
    .from(subjectsTable)
    .where(
      and(
        eq(subjectsTable.id, parsedParams.data.subjectId),
        eq(subjectsTable.userId, userId),
      ),
    )
    .limit(1);

  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }

  const [materials, pendingUploads] = await Promise.all([
    db
      .select()
      .from(studyMaterialsTable)
      .where(eq(studyMaterialsTable.subjectId, subject.id)),
    db
      .select()
      .from(pendingUploadsTable)
      .where(eq(pendingUploadsTable.subjectId, subject.id)),
  ]);

  try {
    await Promise.all([
      ...materials.map((item) => deleteStoredObject(item.objectPath)),
      ...pendingUploads.map((item) => deleteStoredObject(item.objectPath)),
    ]);
  } catch (error) {
    req.log.error({ err: error, subjectId: subject.id }, "Could not remove subject files");
    res.status(500).json({ error: "Could not delete subject files" });
    return;
  }

  await db
    .delete(subjectsTable)
    .where(
      and(
        eq(subjectsTable.id, subject.id),
        eq(subjectsTable.userId, userId),
      ),
    );

  res.status(204).end();
});

router.get(
  "/subjects/:subjectId/materials",
  requireAuth,
  async (req, res) => {
    const parsedParams = GetSubjectMaterialsParams.safeParse(req.params);
    if (!parsedParams.success) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }

    const userId = getUserId(res);
    const [subject] = await db
      .select({ id: subjectsTable.id })
      .from(subjectsTable)
      .where(
        and(
          eq(subjectsTable.id, parsedParams.data.subjectId),
          eq(subjectsTable.userId, userId),
        ),
      )
      .limit(1);

    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }

    const materials = await db
      .select()
      .from(studyMaterialsTable)
      .where(
        and(
          eq(studyMaterialsTable.subjectId, subject.id),
          eq(studyMaterialsTable.userId, userId),
        ),
      )
      .orderBy(studyMaterialsTable.createdAt);

    res.json(GetSubjectMaterialsResponse.parse(materials));
  },
);

router.post(
  "/subjects/:subjectId/materials",
  requireAuth,
  async (req, res) => {
    const parsedParams = GetSubjectMaterialsParams.safeParse(req.params);
    const parsedBody = CreateSubjectMaterialBody.safeParse(req.body);
    if (!parsedParams.success || !parsedBody.success) {
      res.status(400).json({ error: "Invalid material data" });
      return;
    }

    const userId = getUserId(res);
    const [subject] = await db
      .select({ id: subjectsTable.id })
      .from(subjectsTable)
      .where(
        and(
          eq(subjectsTable.id, parsedParams.data.subjectId),
          eq(subjectsTable.userId, userId),
        ),
      )
      .limit(1);

    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }

    const input = parsedBody.data;
    const [pendingUpload] = await db
      .select()
      .from(pendingUploadsTable)
      .where(
        and(
          eq(pendingUploadsTable.userId, userId),
          eq(pendingUploadsTable.subjectId, subject.id),
          eq(pendingUploadsTable.objectPath, input.objectPath),
          eq(pendingUploadsTable.name, input.name),
          eq(pendingUploadsTable.size, input.size),
          eq(pendingUploadsTable.contentType, input.contentType),
        ),
      )
      .limit(1);

    if (!pendingUpload) {
      res.status(404).json({ error: "Upload not found" });
      return;
    }

    try {
      const objectFile = await objectStorage.getObjectEntityFile(
        pendingUpload.objectPath,
      );
      const [metadata] = await objectFile.getMetadata();
      if (Number(metadata.size) !== input.size) {
        res.status(400).json({ error: "Uploaded file size does not match" });
        return;
      }

      let extractedText: string | null = null;
      let extractionStatus:
        | "indexed"
        | "partial"
        | "no_text"
        | "unsupported"
        | "failed" = "failed";
      try {
        const [fileBuffer] = await objectFile.download();
        const extraction = await extractMaterialText(fileBuffer, input.name);
        extractedText = extraction.text;
        extractionStatus = extraction.status;
      } catch (error) {
        req.log.warn(
          { err: error, materialName: input.name },
          "Could not extract study material text",
        );
      }

      await setObjectAclPolicy(objectFile, {
        owner: userId,
        visibility: "private",
      });

      const [material] = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(studyMaterialsTable)
          .values({
            id: randomUUID(),
            userId,
            subjectId: subject.id,
            name: input.name,
            size: input.size,
            contentType: input.contentType,
            objectPath: pendingUpload.objectPath,
            extractedText,
            status: extractionStatus,
          })
          .returning();

        await tx
          .delete(pendingUploadsTable)
          .where(eq(pendingUploadsTable.id, pendingUpload.id));
        return [created];
      });

      res
        .status(201)
        .json(CreateSubjectMaterialResponse.parse(material));
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        res.status(400).json({ error: "Uploaded file was not found" });
        return;
      }
      req.log.error({ err: error }, "Could not save uploaded study material");
      res.status(500).json({ error: "Could not save uploaded study material" });
    }
  },
);

router.delete(
  "/subjects/:subjectId/materials/:materialId",
  requireAuth,
  async (req, res) => {
    const parsedParams = DeleteSubjectMaterialParams.safeParse(req.params);
    if (!parsedParams.success) {
      res.status(404).json({ error: "Material not found" });
      return;
    }

    const userId = getUserId(res);
    const [material] = await db
      .select()
      .from(studyMaterialsTable)
      .where(
        and(
          eq(studyMaterialsTable.id, parsedParams.data.materialId),
          eq(studyMaterialsTable.subjectId, parsedParams.data.subjectId),
          eq(studyMaterialsTable.userId, userId),
        ),
      )
      .limit(1);

    if (!material) {
      res.status(404).json({ error: "Material not found" });
      return;
    }

    try {
      await deleteStoredObject(material.objectPath);
    } catch (error) {
      req.log.error({ err: error, materialId: material.id }, "Could not delete study material");
      res.status(500).json({ error: "Could not delete study material" });
      return;
    }

    await db
      .delete(studyMaterialsTable)
      .where(eq(studyMaterialsTable.id, material.id));
    res.status(204).end();
  },
);

export default router;
