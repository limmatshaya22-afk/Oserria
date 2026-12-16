import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import {
  materialsApi,
  removeStorageObject,
  sessionsApi,
  subjectsApi,
  tasksApi,
  topicsApi,
  unitsApi,
  createSignedUrl,
  type PlannerTask,
  type StudyMaterial,
  type StudySession,
  type Subject,
} from "@/lib/api";
import { onAuthChange, type Student } from "@/lib/auth";
import { extractText } from "@/lib/extract";
import { organise } from "@/lib/study";
import { supabase } from "@/lib/supabase";

// ---------------------------------------------------------------------------
// Shared helpers and small components
// ---------------------------------------------------------------------------

export function useStudent(): { student: Student | null; ready: boolean } {
  const [state, setState] = useState<{ student: Student | null; ready: boolean }>(
    { student: null, ready: false },
  );

  useEffect(() => {
    return onAuthChange((change) => setState(change));
  }, []);

  return state;
}

export function useSubjects(enabled = true) {
  return useQuery({
    queryKey: ["subjects"],
    queryFn: subjectsApi.list,
    enabled,
  });
}

export function useSessions(enabled = true) {
  return useQuery({
    queryKey: ["study-sessions"],
    queryFn: sessionsApi.list,
    enabled,
  });
}

export function useTasks(enabled = true) {
  return useQuery({
    queryKey: ["planner-tasks"],
    queryFn: tasksApi.list,
    enabled,
  });
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <main className="study-page">
      <section className="study-card">
        <p className="profile-status" role="status">
          {label}
        </p>
      </section>
    </main>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <main className="study-page">
      <section className="study-card">
        <div className="profile-error" role="alert">
          <p>{message}</p>
          <button className="dashboard-outline-link" type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      </section>
    </main>
  );
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function computeStreak(sessions: StudySession[]): number {
  const days = new Set(
    sessions.map((session) => session.created_at.slice(0, 10)),
  );
  if (days.size === 0) return 0;

  const today = new Date();
  let streak = 0;
  for (let offset = 0; offset < 366; offset++) {
    const day = new Date(today);
    day.setDate(day.getDate() - offset);
    const key = day.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
    } else if (offset > 0) {
      break;
    }
  }
  return streak;
}

export function formatTaskDate(value: string | null): string {
  if (!value) return "No date";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function buildRecentActivity(
  sessions: StudySession[],
  topicsById: Map<string, { title: string; subjectId: string }>,
  subjectsById: Map<string, Subject>,
) {
  return sessions.slice(0, 6).map((session) => {
    const topic = session.topic_id ? topicsById.get(session.topic_id) : undefined;
    const subject = subjectsById.get(session.subject_id);
    return {
      id: session.id,
      title: topic?.title ?? "Study session",
      subject: subject?.name ?? "Subject",
      score: session.score,
      when: new Date(session.created_at).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      }),
    };
  });
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="conversation-overlay" role="dialog" aria-modal="true">
      <div className="conversation-panel confirm-panel">
        <h2 className="session-card-heading">{title}</h2>
        <p className="study-description">{message}</p>
        <div className="material-actions">
          <button
            className="dashboard-secondary-button"
            type="button"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            className="auth-primary-button"
            type="button"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FilePreview({
  material,
  url,
  onClose,
}: {
  material: StudyMaterial;
  url: string | null;
  onClose: () => void;
}) {
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const isPdf = material.content_type === "application/pdf" ||
    material.name.toLowerCase().endsWith(".pdf");

  useEffect(() => {
    if (isPdf || !url) return;
    let active = true;
    void (async () => {
      try {
        const response = await fetch(url);
        const content = await response.text();
        if (active) setText(content.slice(0, 200_000));
      } catch {
        if (active) setFailed(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [isPdf, url]);

  if (!material) return null;

  return (
    <div className="conversation-overlay" role="dialog" aria-modal="true">
      <div className="conversation-panel file-preview-panel">
        <div className="material-actions">
          <h2 className="session-card-heading">{material.name}</h2>
          <button
            className="conversation-close"
            type="button"
            onClick={onClose}
            aria-label="Close preview"
          >
            ✕
          </button>
        </div>

        {isPdf && url && (
          <iframe
            title={`Preview of ${material.name}`}
            src={url}
            className="file-preview-frame"
          />
        )}

        {!isPdf && text !== null && (
          <pre className="material-content">{text}</pre>
        )}

        {!isPdf && text === null && !failed && (
          <p className="profile-status" role="status">
            Opening document…
          </p>
        )}

        {(failed || (!isPdf && !material.extracted_text && text === null && !url)) && (
          <p className="profile-error" role="alert">
            We could not open a preview of this document. You can still download
            it from your materials list.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Upload pipeline
// ---------------------------------------------------------------------------

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".doc", ".pptx", ".ppt", ".txt", ".md", ".csv"];
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function guessContentType(name: string): string {
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  switch (extension) {
    case ".pdf":
      return "application/pdf";
    case ".docx":
    case ".docm":
    case ".doc":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case ".pptx":
    case ".ppt":
      return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    case ".md":
      return "text/markdown";
    case ".csv":
      return "text/csv";
    default:
      return "text/plain";
  }
}

export async function supabaseStorageUpload(file: File, studentId: string) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${studentId}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage
    .from("materials")
    .upload(storagePath, file, {
      contentType: guessContentType(file.name),
      upsert: false,
    });
  if (error) throw new Error(error.message);
  return storagePath;
}

export async function buildUnitAndTopics(
  subjectId: string,
  materialName: string,
  rawText: string,
): Promise<number> {
  const organised = organise(rawText);
  if (organised.topics.length === 0) return 0;

  const existing = await unitsApi.listBySubject(subjectId);
  const unit = await unitsApi.create({
    subject_id: subjectId,
    material_id: null,
    title: materialName,
    position: existing.length,
  });

  for (let index = 0; index < organised.topics.length; index++) {
    const topic = organised.topics[index];
    await topicsApi.create({
      subject_id: subjectId,
      unit_id: unit.id,
      material_id: null,
      title: topic.title,
      summary: topic.summary,
      content: topic.content,
      position: index,
    });
  }

  return organised.topics.length;
}

type UploadOutcome = {
  name: string;
  state: "uploading" | "reading" | "done" | "saved_without_text" | "error";
  detail: string;
};

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export function DashboardPage() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const sessionsQuery = useSessions(Boolean(studentState.student));
  const tasksQuery = useTasks(Boolean(studentState.student));
  const unitsQueriesCounted = useRef(false);

  const student = studentState.student;

  const subjects = subjectsQuery.data ?? [];
  const sessions = sessionsQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];

  useEffect(() => {
    unitsQueriesCounted.current = false;
  }, [student?.id]);

  const stats = useMemo(() => {
    const totalQuizzes = sessions.filter(
      (session) => session.activity_results?.quiz?.completed,
    );
    const average = totalQuizzes.length
      ? Math.round(
          totalQuizzes.reduce(
            (sum, session) => sum + (session.score ?? 0),
            0,
          ) / totalQuizzes.length,
        )
      : null;
    return {
      subjects: subjects.length,
      sessions: sessions.length,
      streak: computeStreak([...sessions].reverse()),
      average,
    };
  }, [sessions, subjects]);

  const upcoming = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => (a.scheduled_at ?? "9999").localeCompare(b.scheduled_at ?? "9999"))
    .slice(0, 4);

  if (!studentState.ready) return <Loading label="Loading your dashboard…" />;
  if (!student) {
    return (
      <LoadError
        message="Please sign in to see your dashboard."
        onRetry={() => setLocation("/sign-in")}
      />
    );
  }
  if (subjectsQuery.isPending) return <Loading label="Loading your dashboard…" />;
  if (subjectsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your subjects."
        onRetry={() => void subjectsQuery.refetch()}
      />
    );
  }

  const displayName = student.displayName?.trim() || "there";

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <span className="dashboard-eyebrow">Your study space</span>
        <h1>
          Hi {displayName}.
          <br />
          Ready to study?
        </h1>
      </section>

      <section className="dashboard-metrics" aria-label="Your study stats">
        <div className="dashboard-metric">
          <strong>{stats.subjects}</strong>
          <span>Subjects</span>
        </div>
        <div className="dashboard-metric">
          <strong>{stats.sessions}</strong>
          <span>Sessions</span>
        </div>
        <div className="dashboard-metric">
          <strong>{stats.streak}</strong>
          <span>Day streak</span>
        </div>
        <div className="dashboard-metric">
          <strong>{stats.average === null ? "—" : `${stats.average}%`}</strong>
          <span>Quiz average</span>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="dash-subjects">
        <div className="dashboard-section-heading">
          <h2 id="dash-subjects">Your subjects</h2>
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => setLocation("/subjects")}
          >
            View all
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              You have no subjects yet. Add one, then upload your study
              materials.
            </p>
            <button
              className="dashboard-primary-link"
              type="button"
              onClick={() => setLocation("/add-subject")}
            >
              Add your first subject
            </button>
          </div>
        ) : (
          <div className="dashboard-subject-grid">
            {subjects.slice(0, 4).map((subject) => (
              <button
                key={subject.id}
                className="dashboard-subject-card"
                type="button"
                onClick={() => setLocation(`/subjects/${subject.id}`)}
              >
                <span className="dashboard-subject-mark" aria-hidden="true">
                  {subject.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="dashboard-subject-details">
                  <strong>{subject.name}</strong>
                  <small>{subject.code || "Subject"}</small>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="dashboard-two-column">
        <section className="dashboard-section" aria-labelledby="dash-tasks">
          <div className="dashboard-section-heading">
            <h2 id="dash-tasks">Upcoming tasks</h2>
            <button
              className="dashboard-outline-link"
              type="button"
              onClick={() => setLocation("/study-planner")}
            >
              Planner
            </button>
          </div>

          {upcoming.length === 0 ? (
            <p className="dashboard-small-empty">
              No planned tasks. Add one in the study planner.
            </p>
          ) : (
            <ul className="subjects">
              {upcoming.map((task) => (
                <li key={task.id} className="dashboard-progress-line">
                  <span>{task.title}</span>
                  <small>{formatTaskDate(task.scheduled_at)}</small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-section" aria-labelledby="dash-activity">
          <div className="dashboard-section-heading">
            <h2 id="dash-activity">Recent activity</h2>
          </div>

          {sessions.length === 0 ? (
            <p className="dashboard-small-empty">
              Your study sessions will appear here once you start studying.
            </p>
          ) : (
            <ul className="subjects">
              {sessions.slice(0, 4).map((session) => (
                <li key={session.id} className="dashboard-progress-line">
                  <span>
                    {session.score === null
                      ? "Reading session"
                      : `Quiz — ${session.score}%`}
                  </span>
                  <small>
                    {new Date(session.created_at).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                    })}
                  </small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="dashboard-ask" aria-label="Ask Serria">
        <div>
          <h2>Ask Serria</h2>
          <p>
            Stuck on something? Ask your AI study tutor — it answers from your
            own uploaded materials and shows you the source.
          </p>
        </div>
        <button
          className="dashboard-primary-link"
          type="button"
          onClick={() => setLocation("/ask-ai")}
        >
          Ask a question →
        </button>
      </section>
    </main>
  );
}

export function StudyHome() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const subjects = subjectsQuery.data ?? [];

  if (!studentState.ready || subjectsQuery.isPending) {
    return <Loading label="Loading your subjects…" />;
  }
  if (subjectsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your subjects."
        onRetry={() => void subjectsQuery.refetch()}
      />
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Study</span>

        <h1 className="study-title study-title-small">
          Pick a
          <br />
          subject.
        </h1>

        <p className="study-description">
          Choose what you want to study. Your topics come from the documents you
          uploaded.
        </p>

        {subjects.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No subjects yet. Add one first, then upload materials to it.
            </p>
            <button
              className="dashboard-primary-link"
              type="button"
              onClick={() => setLocation("/add-subject")}
            >
              Add a subject
            </button>
          </div>
        ) : (
          <div className="subjects">
            {subjects.map((subject) => (
              <button
                key={subject.id}
                className="unit-button"
                type="button"
                onClick={() => setLocation(`/subjects/${subject.id}`)}
              >
                <span>{subject.name}</span>
                <small>{subject.code || "Open subject"} →</small>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export function MySubjects() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const [pendingDelete, setPendingDelete] = useState<Subject | null>(null);

  const deleteSubject = useMutation({
    mutationFn: subjectsApi.delete,
    onSuccess: () => {
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });

  if (!studentState.ready || subjectsQuery.isPending) {
    return <Loading label="Loading your subjects…" />;
  }
  if (subjectsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your subjects."
        onRetry={() => void subjectsQuery.refetch()}
      />
    );
  }

  const subjects = subjectsQuery.data ?? [];

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Library</span>

        <h1 className="study-title study-title-small">
          My
          <br />
          subjects.
        </h1>

        <p className="study-description">
          Add a subject for each course, then upload your materials to it.
        </p>

        {subjects.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No subjects yet. Create your first one to get started.
            </p>
          </div>
        ) : (
          <div className="subjects">
            {subjects.map((subject) => (
              <div key={subject.id} className="study-card subject-row">
                <button
                  className="unit-button"
                  type="button"
                  onClick={() => setLocation(`/subjects/${subject.id}`)}
                >
                  <span>{subject.name}</span>
                  <small>
                    {subject.code ? `${subject.code} · ` : ""}Open subject →
                  </small>
                </button>

                <div className="material-actions">
                  <button
                    className="dashboard-outline-link"
                    type="button"
                    onClick={() =>
                      setLocation(`/subjects/${subject.id}/upload`)
                    }
                  >
                    Upload materials
                  </button>

                  <button
                    className="dashboard-outline-link"
                    type="button"
                    onClick={() =>
                      setLocation(`/subjects/${subject.id}/materials`)
                    }
                  >
                    Materials
                  </button>

                  <button
                    className="dashboard-outline-link subject-danger-link"
                    type="button"
                    onClick={() => setPendingDelete(subject)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          className="dashboard-primary-link"
          type="button"
          onClick={() => setLocation("/add-subject")}
        >
          + Add subject
        </button>
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingDelete?.name ?? ""}?`}
        message="This removes the subject along with its materials, topics and sessions. This cannot be undone."
        busy={deleteSubject.isPending}
        onConfirm={() => {
          if (pendingDelete) void deleteSubject.mutateAsync(pendingDelete.id);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}

export function AddSubject() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const createSubject = useMutation({
    mutationFn: () => subjectsApi.create(name.trim(), code.trim()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["subjects"] });
      setLocation("/subjects");
    },
    onError: (cause: Error) => setError(cause.message),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    createSubject.mutate();
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">New subject</span>

        <h1 className="study-title study-title-small">
          Add a
          <br />
          subject.
        </h1>

        <p className="study-description">
          Name the course you are studying. You can upload materials right
          after.
        </p>

        <form className="auth-form profile-form" onSubmit={handleSubmit}>
          <label htmlFor="subject-name">
            Subject name
            <input
              id="subject-name"
              type="text"
              value={name}
              maxLength={120}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Financial Reporting"
              required
            />
          </label>

          <label htmlFor="subject-code">
            Code or label (optional)
            <input
              id="subject-code"
              type="text"
              value={code}
              maxLength={40}
              onChange={(event) => setCode(event.target.value)}
              placeholder="e.g. FR201"
            />
          </label>

          {error && (
            <p className="profile-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="auth-primary-button"
            type="submit"
            disabled={createSubject.isPending || !name.trim()}
          >
            {createSubject.isPending ? "Creating…" : "Create subject"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function UploadMaterials() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const studentState = useStudent();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const [outcomes, setOutcomes] = useState<UploadOutcome[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);
  const busy = outcomes.some(
    (outcome) => outcome.state === "uploading" || outcome.state === "reading",
  );

  function updateOutcome(name: string, patch: Partial<UploadOutcome>) {
    setOutcomes((current) =>
      current.map((outcome) =>
        outcome.name === name ? { ...outcome, ...patch } : outcome,
      ),
    );
  }

  async function handleFiles(files: File[]) {
    const student = studentState.student;
    if (!student || !subjectId) return;

    setOutcomes(
      files.map((file) => ({ name: file.name, state: "uploading", detail: "" })),
    );

    for (const file of files) {
      try {
        if (file.size > MAX_FILE_BYTES) {
          updateOutcome(file.name, {
            state: "error",
            detail: "This file is larger than 25 MB.",
          });
          continue;
        }

        updateOutcome(file.name, { state: "reading", detail: "Reading…" });

        const [extraction, storagePath] = await Promise.all([
          extractText(file),
          supabaseStorageUpload(file, student.id),
        ]);

        await materialsApi.create({
          subject_id: subjectId,
          name: file.name,
          storage_path: storagePath,
          size: file.size,
          content_type: guessContentType(file.name),
          extracted_text: extraction.text,
          status: extraction.status,
        });

        let topicCount = 0;
        if (extraction.text) {
          topicCount = await buildUnitAndTopics(
            subjectId,
            file.name,
            extraction.text,
          );
        }

        if (extraction.status === "indexed" || extraction.status === "partial") {
          updateOutcome(file.name, {
            state: "done",
            detail:
              topicCount > 0
                ? `Read and organised into ${topicCount} topic${topicCount === 1 ? "" : "s"}.`
                : "Read and saved.",
          });
        } else {
          updateOutcome(file.name, {
            state: "saved_without_text",
            detail: extraction.note,
          });
        }
      } catch (cause) {
        updateOutcome(file.name, {
          state: "error",
          detail:
            cause instanceof Error
              ? cause.message
              : "Something went wrong uploading this file.",
        });
      }
    }

    void queryClient.invalidateQueries({ queryKey: ["subjects"] });
  }

  if (!studentState.ready || subjectsQuery.isPending) {
    return <Loading label="Loading…" />;
  }
  if (!studentState.student || subjectsQuery.isError || !subject) {
    return (
      <LoadError
        message="We couldn't find that subject."
        onRetry={() => setLocation("/subjects")}
      />
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">{subject.name}</span>

        <h1 className="study-title study-title-small">
          Upload
          <br />
          materials.
        </h1>

        <p className="study-description">
          Add PDF, Word, PowerPoint or text files. Oserria reads the text,
          organises it into topics, and uses it for studying and Serria answers.
        </p>

        <div
          className={`upload-dropzone${dragOver ? " is-dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const files = Array.from(event.dataTransfer.files);
            if (files.length > 0) void handleFiles(files);
          }}
        >
          <p className="dashboard-empty-copy">
            Drag files here, or
          </p>
          <button
            className="dashboard-primary-link"
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            Choose files
          </button>
          <small className="dashboard-small-empty">
            PDF, DOCX, PPTX, TXT, MD or CSV — up to 25 MB each.
          </small>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED_EXTENSIONS.join(",")}
            hidden
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              if (files.length > 0) void handleFiles(files);
            }}
          />
        </div>

        {outcomes.length > 0 && (
          <ul className="subjects" aria-live="polite">
            {outcomes.map((outcome) => (
              <li key={outcome.name} className="dashboard-progress-line">
                <span>
                  {outcome.name}
                  <small className="upload-outcome-detail">
                    {" "}
                    {outcome.state === "uploading" && "— Uploading…"}
                    {outcome.state === "reading" && "— Reading and organising…"}
                    {outcome.state === "done" && ` — ${outcome.detail}`}
                    {outcome.state === "saved_without_text" &&
                      ` — ${outcome.detail}`}
                    {outcome.state === "error" && ` — ${outcome.detail}`}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}

        {outcomes.length > 0 && !busy && (
          <button
            className="dashboard-primary-link"
            type="button"
            onClick={() => setLocation(`/subjects/${subjectId}`)}
          >
            Go to subject →
          </button>
        )}
      </section>
    </main>
  );
}

export function SubjectMaterials() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [, setLocation] = useLocation();
  const studentState = useStudent();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const materialsQuery = useQuery({
    queryKey: ["materials", subjectId],
    queryFn: () => materialsApi.listBySubject(subjectId ?? ""),
    enabled: Boolean(studentState.student && subjectId),
  });

  const [preview, setPreview] = useState<{
    material: StudyMaterial;
    url: string | null;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StudyMaterial | null>(null);
  const [actionError, setActionError] = useState("");

  const deleteMaterial = useMutation({
    mutationFn: async (material: StudyMaterial) => {
      await materialsApi.remove(material.id);
      await removeStorageObject(material.storage_path);
    },
    onSuccess: () => {
      setPendingDelete(null);
      void materialsQuery.refetch();
    },
    onError: (cause: Error) => setActionError(cause.message),
  });

  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);
  const materials = materialsQuery.data ?? [];

  async function openMaterial(material: StudyMaterial) {
    setActionError("");
    try {
      const url = await createSignedUrl(material.storage_path);
      setPreview({ material, url });
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "Could not open this document.",
      );
    }
  }

  if (!studentState.ready || subjectsQuery.isPending || materialsQuery.isPending) {
    return <Loading label="Loading materials…" />;
  }
  if (!subject || materialsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load this subject's materials."
        onRetry={() => void materialsQuery.refetch()}
      />
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">{subject.name}</span>

        <h1 className="study-title study-title-small">
          Study
          <br />
          materials.
        </h1>

        <p className="study-description">
          Open a document to preview it, or remove materials you no longer
          need.
        </p>

        {actionError && (
          <p className="profile-error" role="alert">
            {actionError}
          </p>
        )}

        {materials.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No materials uploaded yet for this subject.
            </p>
            <button
              className="dashboard-primary-link"
              type="button"
              onClick={() => setLocation(`/subjects/${subjectId}/upload`)}
            >
              Upload materials
            </button>
          </div>
        ) : (
          <div className="subjects">
            {materials.map((material) => (
              <div key={material.id} className="study-card subject-row">
                <button
                  className="unit-button"
                  type="button"
                  onClick={() => void openMaterial(material)}
                >
                  <span>{material.name}</span>
                  <small>
                    {formatFileSize(material.size)} ·{" "}
                    {material.status === "indexed"
                      ? "Ready for studying"
                      : material.status === "partial"
                        ? "Partially read (very large file)"
                        : material.status === "no_text"
                          ? "No readable text (e.g. scanned)"
                          : material.status === "unsupported"
                            ? "Preview not supported"
                            : "Could not be read"}
                  </small>
                </button>

                <div className="material-actions">
                  <button
                    className="dashboard-outline-link"
                    type="button"
                    onClick={() => void openMaterial(material)}
                  >
                    Open
                  </button>

                  <button
                    className="dashboard-outline-link subject-danger-link"
                    type="button"
                    onClick={() => setPendingDelete(material)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          className="dashboard-primary-link"
          type="button"
          onClick={() => setLocation(`/subjects/${subjectId}/upload`)}
        >
          + Upload more materials
        </button>
      </section>

      {preview && (
        <FilePreview
          material={preview.material}
          url={preview.url}
          onClose={() => setPreview(null)}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this material?"
        message={`${pendingDelete?.name ?? ""} will be removed, along with its saved text. Topics already created from it stay in place.`}
        busy={deleteMaterial.isPending}
        onConfirm={() => {
          if (pendingDelete) void deleteMaterial.mutateAsync(pendingDelete);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}
