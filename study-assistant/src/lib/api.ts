import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type Subject = {
  id: string;
  name: string;
  code: string;
  created_at: string;
};

export type StudyMaterial = {
  id: string;
  subject_id: string;
  name: string;
  storage_path: string;
  size: number;
  content_type: string;
  extracted_text: string;
  status: string;
  created_at: string;
};

export type Unit = {
  id: string;
  subject_id: string;
  material_id: string | null;
  title: string;
  position: number;
};

export type Topic = {
  id: string;
  subject_id: string;
  unit_id: string;
  material_id: string | null;
  title: string;
  summary: string;
  content: string;
  position: number;
};

export type StudySession = {
  id: string;
  subject_id: string;
  topic_id: string | null;
  activity_results: Record<string, { completed: boolean; correct: boolean | null }>;
  score: number | null;
  created_at: string;
};

export type PlannerTask = {
  id: string;
  subject_id: string | null;
  title: string;
  scheduled_at: string | null;
  duration_minutes: number;
  completed: boolean;
  created_at: string;
};

export type ChatConversation = {
  id: string;
  subject_id: string | null;
  title: string;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  conversation_id: string;
  role: "student" | "ai";
  content: string;
  sources: { title: string; snippet: string }[];
  created_at: string;
};

export type ActivityResults = Record<
  string,
  { completed: boolean; correct: boolean | null }
>;

type AnyQuery =
  | ReturnType<ReturnType<SupabaseClient["from"]>["select"]>
  | PromiseLike<{ data: unknown; error: { message: string } | null }>;

async function rows<T>(query: AnyQuery): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export const subjectsApi = {
  list: () => rows<Subject>(supabase.from("subjects").select("*").order("created_at")),
  create: async (name: string, code: string) => {
    const { data, error } = await supabase
      .from("subjects")
      .insert({ name, code })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Subject;
  },
  update: async (id: string, name: string, code: string) => {
    const { data, error } = await supabase
      .from("subjects")
      .update({ name, code, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Subject;
  },
  delete: async (id: string) => {
    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};

export const materialsApi = {
  listBySubject: (subjectId: string) =>
    rows<StudyMaterial>(
      supabase
        .from("study_materials")
        .select("*")
        .eq("subject_id", subjectId)
        .order("created_at"),
    ),
  listBySubjects: (subjectIds: string[]) =>
    subjectIds.length === 0
      ? Promise.resolve<StudyMaterial[]>([])
      : rows<StudyMaterial>(
          supabase
            .from("study_materials")
            .select("*")
            .in("subject_id", subjectIds)
            .order("created_at"),
        ),
  create: async (input: {
    subject_id: string;
    name: string;
    storage_path: string;
    size: number;
    content_type: string;
    extracted_text: string;
    status: string;
  }) => {
    const { data, error } = await supabase
      .from("study_materials")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as StudyMaterial;
  },
  remove: async (id: string) => {
    const { error } = await supabase.from("study_materials").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};

export const unitsApi = {
  listBySubject: (subjectId: string) =>
    rows<Unit>(
      supabase
        .from("units")
        .select("*")
        .eq("subject_id", subjectId)
        .order("position"),
    ),
  create: async (input: {
    subject_id: string;
    material_id: string | null;
    title: string;
    position: number;
  }) => {
    const { data, error } = await supabase
      .from("units")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Unit;
  },
};

export const topicsApi = {
  listBySubject: (subjectId: string) =>
    rows<Topic>(
      supabase
        .from("topics")
        .select("*")
        .eq("subject_id", subjectId)
        .order("position"),
    ),
  create: async (input: {
    subject_id: string;
    unit_id: string;
    material_id: string | null;
    title: string;
    summary: string;
    content: string;
    position: number;
  }) => {
    const { data, error } = await supabase
      .from("topics")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Topic;
  },
};

export const sessionsApi = {
  list: () =>
    rows<StudySession>(
      supabase.from("study_sessions").select("*").order("created_at", { ascending: false }),
    ),
  create: async (input: {
    subject_id: string;
    topic_id: string | null;
    activity_results: ActivityResults;
    score: number | null;
  }) => {
    const { data, error } = await supabase
      .from("study_sessions")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as StudySession;
  },
};

export const tasksApi = {
  list: () =>
    rows<PlannerTask>(
      supabase.from("planner_tasks").select("*").order("scheduled_at", { ascending: true }),
    ),
  create: async (input: {
    subject_id: string | null;
    title: string;
    scheduled_at: string | null;
    duration_minutes: number;
  }) => {
    const { data, error } = await supabase
      .from("planner_tasks")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as PlannerTask;
  },
  update: async (id: string, patch: Partial<PlannerTask>) => {
    const { data, error } = await supabase
      .from("planner_tasks")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as PlannerTask;
  },
  delete: async (id: string) => {
    const { error } = await supabase.from("planner_tasks").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};

export const chatsApi = {
  listConversations: () =>
    rows<ChatConversation>(
      supabase
        .from("chat_conversations")
        .select("*")
        .order("updated_at", { ascending: false }),
    ),
  createConversation: async (subjectId: string | null, title: string) => {
    const { data, error } = await supabase
      .from("chat_conversations")
      .insert({ subject_id: subjectId, title })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ChatConversation;
  },
  updateConversation: async (id: string, patch: { title?: string; subject_id?: string | null }) => {
    const { error } = await supabase
      .from("chat_conversations")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },
  deleteConversation: async (id: string) => {
    const { error } = await supabase
      .from("chat_conversations")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
  },
  listMessages: (conversationId: string) =>
    rows<ChatMessage>(
      supabase
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at"),
    ),
  createMessage: async (input: {
    conversation_id: string;
    role: "student" | "ai";
    content: string;
    sources: { title: string; snippet: string }[];
  }) => {
    const { data, error } = await supabase
      .from("chat_messages")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ChatMessage;
  },
};

export async function createSignedUrl(storagePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("materials")
    .createSignedUrl(storagePath, 600);
  if (error || !data) throw new Error("Could not open this document.");
  return data.signedUrl;
}

export async function removeStorageObject(storagePath: string): Promise<void> {
  const { error } = await supabase.storage.from("materials").remove([storagePath]);
  if (error) throw new Error(error.message);
}
