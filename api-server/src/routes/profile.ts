import {
  GetProfileResponse,
  UpdateProfileBody,
  UpdateProfileResponse,
} from "@workspace/api-zod";
import { db, studentProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();
const supportedThemes = ["oserria", "sage", "ocean", "lavender"] as const;
type SupportedTheme = (typeof supportedThemes)[number];

function isSupportedTheme(value: unknown): value is SupportedTheme {
  return (
    typeof value === "string" &&
    supportedThemes.includes(value as SupportedTheme)
  );
}

router.get("/profile/theme", requireAuth, async (_req, res) => {
  const userId = res.locals.userId as string;
  const [profile] = await db
    .select({ theme: studentProfilesTable.theme })
    .from(studentProfilesTable)
    .where(eq(studentProfilesTable.userId, userId))
    .limit(1);

  res.json({ theme: profile?.theme ?? "oserria" });
});

router.put("/profile/theme", requireAuth, async (req, res) => {
  const userId = res.locals.userId as string;
  const theme: unknown = req.body?.theme;
  if (!isSupportedTheme(theme)) {
    res.status(400).json({ error: "Choose a supported colour theme" });
    return;
  }

  const [profile] = await db
    .insert(studentProfilesTable)
    .values({
      userId,
      displayName: null,
      theme,
    })
    .onConflictDoUpdate({
      target: studentProfilesTable.userId,
      set: {
        theme,
        updatedAt: new Date(),
      },
    })
    .returning({ theme: studentProfilesTable.theme });

  res.json({ theme: profile.theme });
});

router.get("/profile", requireAuth, async (_req, res) => {
  const userId = res.locals.userId as string;

  await db
    .insert(studentProfilesTable)
    .values({ userId, displayName: null })
    .onConflictDoNothing();

  const [profile] = await db
    .select()
    .from(studentProfilesTable)
    .where(eq(studentProfilesTable.userId, userId))
    .limit(1);

  res.json(GetProfileResponse.parse(profile));
});

router.put("/profile", requireAuth, async (req, res) => {
  const userId = res.locals.userId as string;
  let input;
  try {
    input = UpdateProfileBody.parse(req.body);
  } catch {
    res.status(400).json({ error: "Invalid profile data" });
    return;
  }

  const displayName = input.displayName?.trim() || null;

  const [profile] = await db
    .insert(studentProfilesTable)
    .values({ userId, displayName })
    .onConflictDoUpdate({
      target: studentProfilesTable.userId,
      set: { displayName, updatedAt: new Date() },
    })
    .returning();

  res.json(UpdateProfileResponse.parse(profile));
});

export default router;
