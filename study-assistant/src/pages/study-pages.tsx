import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import {
  chatsApi,
  materialsApi,
  sessionsApi,
  subjectsApi,
  tasksApi,
  topicsApi,
  unitsApi,
  type ChatConversation,
  type ChatMessage,
  type PlannerTask,
  type StudySession,
  type Subject,
  type Topic,
} from "@/lib/api";
import { askSerria } from "@/lib/serria";
import { buildChunks, type SourceChunk } from "@/lib/study";
import {
  buildRecentActivity,
  computeStreak,
  ConfirmDialog,
  formatTaskDate,
  Loading,
  LoadError,
  useSessions,
  useStudent,
  useSubjects,
  useTasks,
} from "@/pages/subjects";

export {
  DashboardPage,
  StudyHome,
  MySubjects,
  AddSubject,
  UploadMaterials,
  SubjectMaterials,
  ConfirmDialog,
  FilePreview,
  useStudent,
  useSubjects,
  Loading,
  LoadError,
  formatFileSize,
  computeStreak,
  buildRecentActivity,
  formatTaskDate,
} from "@/pages/subjects";

export type { Student } from "@/lib/auth";

// ---------------------------------------------------------------------------
// Shared subject data hooks
// ---------------------------------------------------------------------------

export function useSubjectData(subjectId: string | undefined) {
  const studentState = useStudent();
  const enabled = Boolean(studentState.student && subjectId);

  const subjectsQuery = useSubjects(enabled);
  const unitsQuery = useQuery({
    queryKey: ["units", subjectId],
    queryFn: () => unitsApi.listBySubject(subjectId ?? ""),
    enabled,
  });
  const topicsQuery = useQuery({
    queryKey: ["topics", subjectId],
    queryFn: () => topicsApi.listBySubject(subjectId ?? ""),
    enabled,
  });
  const materialsQuery = useQuery({
    queryKey: ["materials", subjectId],
    queryFn: () => materialsApi.listBySubject(subjectId ?? ""),
    enabled,
  });

  return { studentState, subjectsQuery, unitsQuery, topicsQuery, materialsQuery };
}

// ---------------------------------------------------------------------------
// Choose unit / topic
// ---------------------------------------------------------------------------

export function ChooseUnit() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [, setLocation] = useLocation();
  const { studentState, subjectsQuery, unitsQuery, topicsQuery } =
    useSubjectData(subjectId);

  if (!studentState.ready || subjectsQuery.isPending || unitsQuery.isPending) {
    return <Loading label="Loading subject…" />;
  }
  if (subjectsQuery.isError || unitsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load this subject."
        onRetry={() => {
          void subjectsQuery.refetch();
          void unitsQuery.refetch();
        }}
      />
    );
  }

  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);
  if (!subject) {
    return (
      <LoadError
        message="We couldn't find that subject."
        onRetry={() => setLocation("/subjects")}
      />
    );
  }

  const units = unitsQuery.data ?? [];
  const topics = topicsQuery.data ?? [];

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">{subject.name}</span>

        <h1 className="study-title study-title-small">
          Choose a
          <br />
          unit.
        </h1>

        <p className="study-description">
          Units are created from the materials you uploaded.
        </p>

        <div className="dashboard-section-heading">
          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => setLocation(`/subjects/${subjectId}/upload`)}
          >
            + Upload materials
          </button>

          <button
            className="dashboard-outline-link"
            type="button"
            onClick={() => setLocation(`/subjects/${subjectId}/materials`)}
          >
            Materials
          </button>
        </div>

        {units.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No units yet. Upload a study material and Oserria will organise it
              into units and topics.
            </p>
          </div>
        ) : (
          <div className="subjects">
            {units.map((unit) => {
              const unitTopics = topics.filter((topic) => topic.unit_id === unit.id);
              return (
                <button
                  key={unit.id}
                  className="unit-button"
                  type="button"
                  onClick={() => setLocation(`/subjects/${subjectId}/units/${unit.id}`)}
                >
                  <span>{unit.title}</span>
                  <small>
                    {unitTopics.length} topic{unitTopics.length === 1 ? "" : "s"} →
                  </small>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export function ChooseTopic() {
  const { subjectId, unitId } = useParams<{
    subjectId: string;
    unitId: string;
  }>();
  const [, setLocation] = useLocation();
  const { studentState, subjectsQuery, unitsQuery, topicsQuery } =
    useSubjectData(subjectId);

  if (!studentState.ready || subjectsQuery.isPending || topicsQuery.isPending) {
    return <Loading label="Loading topics…" />;
  }
  if (subjectsQuery.isError || topicsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load this unit."
        onRetry={() => {
          void topicsQuery.refetch();
        }}
      />
    );
  }

  const unit = unitsQuery.data?.find((entry) => entry.id === unitId);
  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);
  const topics = (topicsQuery.data ?? []).filter((topic) => topic.unit_id === unitId);

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">{subject?.name ?? "Subject"}</span>

        <h1 className="study-title study-title-small">
          {unit?.title ?? "Unit"}
        </h1>

        <p className="study-description">
          Pick a topic to study. Topics come straight from your documents.
        </p>

        {topics.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No topics were found in this unit's material. If the document had
              no readable text, try a different file.
            </p>
          </div>
        ) : (
          <div className="subjects">
            {topics.map((topic) => (
              <button
                key={topic.id}
                className="unit-button"
                type="button"
                onClick={() =>
                  setLocation(
                    `/subjects/${subjectId}/units/${unitId}/topics/${topic.id}`,
                  )
                }
              >
                <span>{topic.title}</span>
                <small>{topic.summary || "Open topic →"}</small>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export function TopicPage() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();
  const [, setLocation] = useLocation();
  const { studentState, subjectsQuery, topicsQuery } = useSubjectData(subjectId);

  if (!studentState.ready || subjectsQuery.isPending || topicsQuery.isPending) {
    return <Loading label="Loading topic…" />;
  }
  if (subjectsQuery.isError || topicsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load this topic."
        onRetry={() => void topicsQuery.refetch()}
      />
    );
  }

  const topic = topicsQuery.data?.find((entry) => entry.id === topicId);
  if (!topic) {
    return (
      <LoadError
        message="We couldn't find that topic."
        onRetry={() => setLocation(`/subjects/${subjectId}/units/${unitId}`)}
      />
    );
  }

  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">{subject?.name ?? "Subject"}</span>

        <h1 className="study-title study-title-small">{topic.title}</h1>

        <p className="study-description">
          {topic.summary || "Study this topic, then test yourself."}
        </p>

        <div className="study-card current-topic-card">
          <h2 className="session-card-heading">Material</h2>
          <pre className="material-content">
            {topic.content || topic.summary || "No material text was extracted for this topic."}
          </pre>
        </div>

        <button
          className="dashboard-primary-link"
          type="button"
          onClick={() =>
            setLocation(
              `/subjects/${subjectId}/units/${unitId}/topics/${topicId}/activity`,
            )
          }
        >
          Start studying this topic →
        </button>
      </section>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Study session (read + quiz)
// ---------------------------------------------------------------------------

type QuizQuestion = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export function makeQuiz(topic: Topic): QuizQuestion[] {
  const sentences =
    (topic.content || topic.summary)
      .replace(/\s+/g, " ")
      .match(/[^.!?]+[.!?]/g)
      ?.map((sentence) => sentence.trim())
      .filter((sentence) => sentence.split(" ").length >= 6) ?? [];

  const questions: QuizQuestion[] = [];

  for (const sentence of sentences) {
    if (questions.length >= 3) break;
    const words = sentence.split(" ");
    const targetIndex = words.findIndex(
      (word) => word.replace(/[^a-zA-Z]/g, "").length > 6,
    );
    if (targetIndex === -1) continue;

    const answerWord = words[targetIndex].replace(/[^a-zA-Z-]/g, "");
    if (!answerWord) continue;

    const distractors = sentences
      .filter((other) => other !== sentence)
      .map((other) => {
        const match = other.match(/\b[a-z]{6,}\b/i);
        return match ? match[0] : "";
      })
      .filter((word) => word && word.toLowerCase() !== answerWord.toLowerCase());

    const options = [
      answerWord,
      distractors[0] ?? "option",
      distractors[1] ?? "value",
      distractors[2] ?? "concept",
    ].filter((option, index, all) => all.indexOf(option) === index);

    if (options.length < 2) continue;

    questions.push({
      prompt: sentence.replace(words[targetIndex], "______"),
      options: options.slice(0, 4),
      answer: 0,
      explanation: sentence,
    });
  }

  return questions;
}

export function StudySessionPage() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { studentState, subjectsQuery, topicsQuery, materialsQuery } =
    useSubjectData(subjectId);

  const [activity, setActivity] = useState<"read" | "quiz" | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [helpQuestion, setHelpQuestion] = useState("");
  const [helpReply, setHelpReply] = useState("");
  const [helpBusy, setHelpBusy] = useState(false);
  const [helpError, setHelpError] = useState("");

  const topic = topicsQuery.data?.find((entry) => entry.id === topicId);
  const subject = subjectsQuery.data?.find((entry) => entry.id === subjectId);
  const quiz = useMemo(() => (topic ? makeQuiz(topic) : []), [topic]);

  const materialText = topic?.content || topic?.summary || "";

  async function requestHelp() {
    if (!helpQuestion.trim()) return;
    setHelpBusy(true);
    setHelpError("");
    try {
      const materials = materialsQuery.data ?? [];
      const context = buildChunks(
        materials.map((material) => ({
          name: material.name,
          extracted_text: material.extracted_text,
        })),
        helpQuestion,
        3,
      );
      const { reply } = await askSerria(
        [{ role: "student", content: helpQuestion }],
        context,
      );
      setHelpReply(reply);
    } catch (cause) {
      setHelpError(
        cause instanceof Error ? cause.message : "Serria could not help right now.",
      );
    } finally {
      setHelpBusy(false);
    }
  }

  async function finishSession(activityKey: "read" | "quiz") {
    if (!subjectId || !topic) return;
    setSaving(true);

    const quizResults = quiz.map((question, index) => ({
      completed: submitted,
      correct: submitted ? answers[index] === question.answer : null,
    }));

    const total = quizResults.filter((result) => result.completed).length;
    const correct = quizResults.filter((result) => result.correct).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : null;

    try {
      await sessionsApi.create({
        subject_id: subjectId,
        topic_id: topic.id,
        activity_results:
          activityKey === "read"
            ? { read: { completed: true, correct: null } }
            : { quiz: { completed: submitted, correct: score !== null ? correct === total : null } },
        score: activityKey === "quiz" ? score : null,
      });
      await queryClient.invalidateQueries({ queryKey: ["study-sessions"] });
      setLocation(
        `/subjects/${subjectId}/units/${unitId}/topics/${topicId}/session-summary`,
      );
    } finally {
      setSaving(false);
    }
  }

  if (!studentState.ready || subjectsQuery.isPending || topicsQuery.isPending) {
    return <Loading label="Loading session…" />;
  }
  if (!topic || !subject) {
    return (
      <LoadError
        message="We couldn't load this session."
        onRetry={() => setLocation(`/subjects/${subjectId}`)}
      />
    );
  }

  return (
    <main className="study-session-page">
      <div className="study-session-shell">
        <div className="study-session-header">
          <span className="session-label">{subject.name}</span>
          <h1>{topic.title}</h1>
        </div>

        <section className="session-card">
          <h2 className="session-card-heading">Material</h2>
          <pre className="material-content">
            {materialText || "No material text was extracted for this topic."}
          </pre>
        </section>

        {!activity && (
          <section className="activity-selector" aria-label="Choose an activity">
            <h2 className="session-card-heading">Choose an activity</h2>

            <button
              className="activity-option"
              type="button"
              onClick={() => setActivity("read")}
            >
              <span className="activity-icon" aria-hidden="true">
                📖
              </span>
              <span className="activity-option-copy">
                <strong>Read</strong>
                <small>Study the material at your own pace.</small>
              </span>
              <span className="activity-arrow" aria-hidden="true">
                →
              </span>
            </button>

            <button
              className="activity-option"
              type="button"
              disabled={quiz.length === 0}
              onClick={() => setActivity("quiz")}
            >
              <span className="activity-icon" aria-hidden="true">
                ✍️
              </span>
              <span className="activity-option-copy">
                <strong>Quiz</strong>
                <small>
                  {quiz.length === 0
                    ? "Not enough material text for a quiz."
                    : `${quiz.length} question${quiz.length === 1 ? "" : "s"} from your material.`}
                </small>
              </span>
              <span className="activity-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </section>
        )}

        {activity === "read" && (
          <section className="session-card" aria-label="Reading activity">
            <h2 className="session-card-heading">Reading</h2>
            <p className="study-description">
              Take your time with the material above. Mark it complete when
              you're done.
            </p>
            <button
              className="activity-primary-button"
              type="button"
              disabled={saving}
              onClick={() => void finishSession("read")}
            >
              {saving ? "Saving…" : "Mark as read"}
            </button>
          </section>
        )}

        {activity === "quiz" && (
          <section className="session-card" aria-label="Quiz activity">
            <h2 className="session-card-heading">Quiz</h2>

            {quiz.map((question, questionIndex) => (
              <div key={questionIndex} className="answer-options">
                <p>{question.prompt}</p>
                {question.options.map((option, optionIndex) => {
                  const chosen = answers[questionIndex] === optionIndex;
                  const revealed = submitted;
                  const isAnswer = question.answer === optionIndex;

                  return (
                    <button
                      key={optionIndex}
                      className={`answer-option${
                        revealed && isAnswer ? " is-correct" : ""
                      }${revealed && chosen && !isAnswer ? " is-wrong" : ""}`}
                      type="button"
                      aria-pressed={chosen}
                      disabled={submitted}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [questionIndex]: optionIndex,
                        }))
                      }
                    >
                      <span className="answer-letter" aria-hidden="true">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
                {submitted && (
                  <p className="activity-feedback">{question.explanation}</p>
                )}
              </div>
            ))}

            {!submitted ? (
              <button
                className="activity-primary-button"
                type="button"
                disabled={
                  saving || Object.keys(answers).length < quiz.length
                }
                onClick={() => setSubmitted(true)}
              >
                Submit answers
              </button>
            ) : (
              <button
                className="activity-primary-button"
                type="button"
                disabled={saving}
                onClick={() => void finishSession("quiz")}
              >
                {saving ? "Saving…" : "Finish session"}
              </button>
            )}
          </section>
        )}

        <section className="ai-session-card" aria-label="Ask Serria for help">
          <h2 className="session-card-heading">Stuck? Ask Serria</h2>

          <form
            className="session-ai-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void requestHelp();
            }}
          >
            <input
              type="text"
              value={helpQuestion}
              onChange={(event) => setHelpQuestion(event.target.value)}
              placeholder="Ask about this topic…"
              aria-label="Ask Serria about this topic"
            />
            <button
              className="dashboard-primary-link"
              type="submit"
              disabled={helpBusy || !helpQuestion.trim()}
            >
              {helpBusy ? "Thinking…" : "Ask"}
            </button>
          </form>

          {helpError && (
            <p className="profile-error" role="alert">
              {helpError}
            </p>
          )}

          {helpReply && (
            <div className="ai-message">
              <span className="message-label">Serria</span>
              <p>{helpReply}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export function SessionSummary() {
  const { subjectId, unitId, topicId } = useParams<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>();
  const [, setLocation] = useLocation();
  const sessionsQuery = useSessions();
  const topicsQuery = useQuery({
    queryKey: ["topics", subjectId],
    queryFn: () => topicsApi.listBySubject(subjectId ?? ""),
    enabled: Boolean(subjectId),
  });

  const latest = (sessionsQuery.data ?? []).find(
    (session) => session.topic_id === topicId,
  );

  const topic = topicsQuery.data?.find((entry) => entry.id === topicId);

  if (sessionsQuery.isPending || topicsQuery.isPending) {
    return <Loading label="Loading summary…" />;
  }
  if (sessionsQuery.isError || !latest) {
    return (
      <LoadError
        message="We couldn't load this session summary."
        onRetry={() => void sessionsQuery.refetch()}
      />
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Session complete</span>

        <h1 className="study-title study-title-small">
          Well
          <br />
          done.
        </h1>

        <p className="study-description">
          {topic?.title ? `You studied "${topic.title}".` : "You finished a study session."}
        </p>

        <div className="dashboard-metrics">
          <div className="dashboard-metric">
            <strong>
              {latest.score === null ? "—" : `${latest.score}%`}
            </strong>
            <span>Score</span>
          </div>
          <div className="dashboard-metric">
            <strong>
              {latest.activity_results?.quiz?.completed ? "Quiz" : "Read"}
            </strong>
            <span>Activity</span>
          </div>
        </div>

        <button
          className="dashboard-primary-link"
          type="button"
          onClick={() =>
            setLocation(`/subjects/${subjectId}/units/${unitId}/topics/${topicId}`)
          }
        >
          Back to topic
        </button>

        <button
          className="dashboard-outline-link"
          type="button"
          onClick={() => setLocation("/dashboard")}
        >
          Go to dashboard
        </button>
      </section>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Ask Serria
// ---------------------------------------------------------------------------

export function AskAIPage() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const queryClient = useQueryClient();

  const [subjectId, setSubjectId] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [thread, setThread] = useState<{ role: "student" | "ai"; content: string; sources: SourceChunk[] }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);

  const subjects = subjectsQuery.data ?? [];

  useEffect(() => {
    if (!subjectId && subjects.length > 0) {
      setSubjectId(subjects[0].id);
    }
  }, [subjects, subjectId]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || busy || !studentState.student) return;

    setBusy(true);
    setError("");
    setQuestion("");

    const materials = subjectId
      ? await materialsApi.listBySubject(subjectId)
      : [];
    const context = buildChunks(
      materials.map((material) => ({
        name: material.name,
        extracted_text: material.extracted_text,
      })),
      trimmed,
    );

    setThread((current) => [
      ...current,
      { role: "student", content: trimmed, sources: [] },
    ]);

    try {
      const { reply } = await askSerria(
        [
          ...thread.map((message) => ({ role: message.role, content: message.content })),
          { role: "student", content: trimmed },
        ],
        context,
      );
      setThread((current) => [
        ...current,
        { role: "ai", content: reply, sources: context },
      ]);

      let activeId = conversationId;
      if (!activeId) {
        const conversation = await chatsApi.createConversation(
          subjectId || null,
          trimmed.slice(0, 80),
        );
        activeId = conversation.id;
        setConversationId(activeId);
      }

      await chatsApi.createMessage({
        conversation_id: activeId,
        role: "student",
        content: trimmed,
        sources: [],
      });
      await chatsApi.createMessage({
        conversation_id: activeId,
        role: "ai",
        content: reply,
        sources: context,
      });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Serria could not answer right now.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!studentState.ready || subjectsQuery.isPending) {
    return <Loading label="Loading Serria…" />;
  }
  if (!studentState.student) {
    return (
      <LoadError
        message="Please sign in to ask Serria."
        onRetry={() => setLocation("/sign-in")}
      />
    );
  }
  if (subjectsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your subjects."
        onRetry={() => void subjectsQuery.refetch()}
      />
    );
  }

  const hasMaterials = subjects.length > 0;

  return (
    <main className="ask-ai-page">
      <section className="ask-ai-header">
        <span className="dashboard-eyebrow">Serria</span>
        <h1>Ask your study tutor.</h1>
        <p className="ask-ai-description">
          Serria answers from your uploaded materials and shows which document
          each answer came from.
        </p>
      </section>

      <section className="ask-ai-card">
        {hasMaterials ? (
          <label className="ask-ai-subject-filter" htmlFor="ask-ai-subject">
            Answer from
            <select
              id="ask-ai-subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
            >
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="ask-ai-disclaimer">
            Add a subject and upload materials first, so Serria can answer from
            your own documents.
          </p>
        )}

        <div className="ask-ai-messages">
          {thread.length === 0 && (
            <div className="ask-ai-empty-state">
              <span className="ask-ai-empty-mark" aria-hidden="true">
                S
              </span>
              <p>
                Ask anything about your materials — Serria cites the document it
                used and marks anything from general knowledge.
              </p>
            </div>
          )}

          {thread.map((message, index) => (
            <div
              key={index}
              className={`ask-ai-message ${
                message.role === "student" ? "student-message" : "ai-message"
              }`}
            >
              <span className="ask-ai-message-label">
                {message.role === "student" ? "You" : "Serria"}
              </span>
              <p>{message.content}</p>
              {message.role === "ai" && message.sources.length > 0 && (
                <div className="ask-ai-sources">
                  <span className="ask-ai-message-label">Sources</span>
                  <ul>
                    {message.sources.map((source, sourceIndex) => (
                      <li key={sourceIndex}>
                        <strong>{source.title}</strong> — "
                        {source.snippet.slice(0, 140).trim()}…"
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          {busy && (
            <p className="profile-status" role="status">
              Serria is thinking…
            </p>
          )}

          {error && (
            <p className="profile-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <form className="ask-ai-composer" onSubmit={send}>
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={
              hasMaterials
                ? "Ask about your materials…"
                : "Upload materials first to ask about them"
            }
            aria-label="Ask Serria"
            disabled={!hasMaterials || busy}
          />
          <button
            className="auth-primary-button"
            type="submit"
            disabled={!hasMaterials || busy || !question.trim()}
          >
            Send
          </button>
        </form>
      </section>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Conversation history
// ---------------------------------------------------------------------------

export function ConversationHistoryPage() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: chatsApi.listConversations,
    enabled: Boolean(studentState.student),
  });
  const [open, setOpen] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ChatConversation | null>(null);

  const deleteConversation = useMutation({
    mutationFn: chatsApi.deleteConversation,
    onSuccess: () => {
      setPendingDelete(null);
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  async function openConversation(conversation: ChatConversation) {
    setOpen(conversation);
    setMessagesLoading(true);
    try {
      setMessages(await chatsApi.listMessages(conversation.id));
    } finally {
      setMessagesLoading(false);
    }
  }

  if (!studentState.ready || conversationsQuery.isPending) {
    return <Loading label="Loading conversations…" />;
  }
  if (conversationsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your conversations."
        onRetry={() => void conversationsQuery.refetch()}
      />
    );
  }

  const conversations = conversationsQuery.data ?? [];

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">AI History</span>

        <h1 className="study-title study-title-small">
          Your
          <br />
          conversations.
        </h1>

        <p className="study-description">
          Previous Serria conversations are saved here.
        </p>

        {conversations.length === 0 ? (
          <div className="dashboard-empty-row">
            <p className="dashboard-empty-copy">
              No conversations yet. Ask Serria something from the Ask AI page.
            </p>
            <button
              className="dashboard-primary-link"
              type="button"
              onClick={() => setLocation("/ask-ai")}
            >
              Ask Serria
            </button>
          </div>
        ) : (
          <div className="subjects">
            {conversations.map((conversation) => (
              <div key={conversation.id} className="study-card subject-row">
                <button
                  className="unit-button"
                  type="button"
                  onClick={() => void openConversation(conversation)}
                >
                  <span>{conversation.title}</span>
                  <small>
                    {new Date(conversation.created_at).toLocaleDateString(
                      undefined,
                      { day: "numeric", month: "short" },
                    )}{" "}
                    · Open conversation →
                  </small>
                </button>

                <div className="material-actions">
                  <button
                    className="dashboard-outline-link subject-danger-link"
                    type="button"
                    onClick={() => setPendingDelete(conversation)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {open && (
        <div className="conversation-overlay" role="dialog" aria-modal="true">
          <div className="conversation-panel">
            <div className="material-actions">
              <h2 className="session-card-heading">{open.title}</h2>
              <button
                className="conversation-close"
                type="button"
                onClick={() => setOpen(null)}
                aria-label="Close conversation"
              >
                ✕
              </button>
            </div>

            <div className="conversation-messages">
              {messagesLoading && (
                <p className="profile-status" role="status">
                  Loading messages…
                </p>
              )}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`conversation-message ${
                    message.role === "student" ? "student-message" : "ai-message"
                  }`}
                >
                  <span className="message-label">
                    {message.role === "student" ? "You" : "Serria"}
                  </span>
                  <p>{message.content}</p>
                  {message.role === "ai" && message.sources.length > 0 && (
                    <div className="ask-ai-sources">
                      <ul>
                        {message.sources.map((source, index) => (
                          <li key={index}>
                            <strong>{source.title}</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this conversation?"
        message="All messages in this conversation will be removed. This cannot be undone."
        busy={deleteConversation.isPending}
        onConfirm={() => {
          if (pendingDelete) void deleteConversation.mutateAsync(pendingDelete.id);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

export function ProgressPage() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const sessionsQuery = useSessions(Boolean(studentState.student));
  const topicsQuery = useQuery({
    queryKey: ["all-topics"],
    queryFn: async () => {
      const subjects = await subjectsApi.list();
      const all: (Topic & { subjectName: string })[] = [];
      for (const subject of subjects) {
        const subjectTopics = await topicsApi.listBySubject(subject.id);
        for (const topic of subjectTopics) {
          all.push({ ...topic, subjectName: subject.name });
        }
      }
      return all;
    },
    enabled: Boolean(studentState.student),
  });

  if (!studentState.ready || subjectsQuery.isPending || sessionsQuery.isPending) {
    return <Loading label="Loading your progress…" />;
  }
  if (subjectsQuery.isError || sessionsQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your progress."
        onRetry={() => {
          void subjectsQuery.refetch();
          void sessionsQuery.refetch();
        }}
      />
    );
  }

  const subjects = subjectsQuery.data ?? [];
  const sessions = sessionsQuery.data ?? [];
  const topics = topicsQuery.data ?? [];

  const studiedTopicIds = new Set(
    sessions.map((session) => session.topic_id).filter(Boolean) as string[],
  );
  const quizSessions = sessions.filter(
    (session) => session.activity_results?.quiz?.completed && session.score !== null,
  );
  const average =
    quizSessions.length > 0
      ? Math.round(
          quizSessions.reduce((sum, session) => sum + (session.score ?? 0), 0) /
            quizSessions.length,
        )
      : null;

  const perSubject = subjects.map((subject) => {
    const subjectSessions = sessions.filter(
      (session) => session.subject_id === subject.id,
    );
    const subjectQuizzes = subjectSessions.filter(
      (session) => session.activity_results?.quiz?.completed && session.score !== null,
    );
    return {
      subject,
      sessions: subjectSessions.length,
      average: subjectQuizzes.length
        ? Math.round(
            subjectQuizzes.reduce((sum, session) => sum + (session.score ?? 0), 0) /
              subjectQuizzes.length,
          )
        : null,
    };
  });

  const toRevisit = perSubject.filter(
    (entry) => entry.average !== null && entry.average < 70,
  );

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Progress</span>

        <h1 className="study-title study-title-small">
          How you're
          <br />
          doing.
        </h1>

        <p className="study-description">
          These numbers come from your real study sessions.
        </p>

        <div className="dashboard-metrics">
          <div className="dashboard-metric">
            <strong>{studiedTopicIds.size}</strong>
            <span>Topics studied</span>
          </div>
          <div className="dashboard-metric">
            <strong>{sessions.length}</strong>
            <span>Sessions</span>
          </div>
          <div className="dashboard-metric">
            <strong>{average === null ? "—" : `${average}%`}</strong>
            <span>Quiz average</span>
          </div>
          <div className="dashboard-metric">
            <strong>{computeStreak([...sessions].reverse())}</strong>
            <span>Day streak</span>
          </div>
        </div>

        <h2 className="session-card-heading">By subject</h2>

        {perSubject.length === 0 ? (
          <p className="dashboard-small-empty">
            No subjects yet. Add one and study a topic to see progress here.
          </p>
        ) : (
          <ul className="subjects">
            {perSubject.map((entry) => (
              <li key={entry.subject.id} className="dashboard-progress-line">
                <span>{entry.subject.name}</span>
                <small>
                  {entry.sessions} session{entry.sessions === 1 ? "" : "s"}
                  {entry.average !== null ? ` · ${entry.average}% avg` : ""}
                </small>
              </li>
            ))}
          </ul>
        )}

        <h2 className="session-card-heading">Areas to revisit</h2>

        {toRevisit.length === 0 ? (
          <p className="dashboard-small-empty">
            {quizSessions.length === 0
              ? "Take a quiz to see which subjects need another pass."
              : "Nothing below 70% right now. Keep going!"}
          </p>
        ) : (
          <ul className="subjects">
            {toRevisit.map((entry) => (
              <li key={entry.subject.id} className="dashboard-progress-line">
                <span>{entry.subject.name}</span>
                <small>{entry.average}% average — worth another look</small>
              </li>
            ))}
          </ul>
        )}

        <button
          className="dashboard-outline-link"
          type="button"
          onClick={() => setLocation("/study")}
        >
          Study a topic →
        </button>
      </section>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Planner
// ---------------------------------------------------------------------------

export function StudyPlannerPage() {
  const studentState = useStudent();
  const [, setLocation] = useLocation();
  const subjectsQuery = useSubjects(Boolean(studentState.student));
  const tasksQuery = useTasks(Boolean(studentState.student));
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [error, setError] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  const createTask = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      setTitle("");
      setScheduledAt("");
      void queryClient.invalidateQueries({ queryKey: ["planner-tasks"] });
    },
    onError: (cause: Error) => setError(cause.message),
  });

  const updateTask = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      tasksApi.update(id, { completed }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["planner-tasks"] }),
    onError: (cause: Error) => setError(cause.message),
  });

  const deleteTask = useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["planner-tasks"] }),
    onError: (cause: Error) => setError(cause.message),
  });

  if (!studentState.ready || tasksQuery.isPending) {
    return <Loading label="Loading your planner…" />;
  }
  if (!studentState.student) {
    return (
      <LoadError
        message="Please sign in to use the planner."
        onRetry={() => setLocation("/sign-in")}
      />
    );
  }
  if (tasksQuery.isError) {
    return (
      <LoadError
        message="We couldn't load your tasks."
        onRetry={() => void tasksQuery.refetch()}
      />
    );
  }

  const subjects = subjectsQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];
  const upcoming = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    createTask.mutate({
      subject_id: subjectId || null,
      title: title.trim(),
      scheduled_at: scheduledAt || null,
      duration_minutes: 30,
    });
  }

  function TaskRow({ task }: { task: PlannerTask }) {
    const subject = subjects.find((entry) => entry.id === task.subject_id);
    return (
      <li className="dashboard-progress-line planner-task-row">
        <span>
          <strong className={task.completed ? "planner-done" : ""}>
            {task.title}
          </strong>
          <small>
            {subject ? `${subject.name} · ` : ""}
            {formatTaskDate(task.scheduled_at)} · {task.duration_minutes} min
          </small>
        </span>
        <span className="material-actions">
          <button
            className="dashboard-outline-link"
            type="button"
            disabled={updateTask.isPending}
            onClick={() =>
              void updateTask.mutateAsync({
                id: task.id,
                completed: !task.completed,
              })
            }
          >
            {task.completed ? "Undo" : "Complete"}
          </button>
          <button
            className="dashboard-outline-link subject-danger-link"
            type="button"
            disabled={deleteTask.isPending}
            onClick={() => void deleteTask.mutateAsync(task.id)}
          >
            Delete
          </button>
        </span>
      </li>
    );
  }

  return (
    <main className="study-page">
      <section className="study-card study-home-card">
        <span className="dashboard-eyebrow">Planner</span>

        <h1 className="study-title study-title-small">
          Study
          <br />
          planner.
        </h1>

        <p className="study-description">
          Plan what to study and when. Completed tasks move down the list.
        </p>

        <form className="auth-form profile-form" onSubmit={handleSubmit}>
          <label htmlFor="task-title">
            Task
            <input
              id="task-title"
              type="text"
              value={title}
              maxLength={160}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Review Chapter 3"
              required
            />
          </label>

          <label htmlFor="task-subject">
            Subject (optional)
            <select
              id="task-subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
            >
              <option value="">No subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="task-date">
            Date (optional)
            <input
              id="task-date"
              type="date"
              value={scheduledAt}
              min={today}
              onChange={(event) => setScheduledAt(event.target.value)}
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
            disabled={createTask.isPending || !title.trim()}
          >
            {createTask.isPending ? "Adding…" : "Add task"}
          </button>
        </form>

        <h2 className="session-card-heading">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="dashboard-small-empty">Nothing planned yet.</p>
        ) : (
          <ul className="subjects">
            {upcoming.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
        )}

        <h2 className="session-card-heading">Completed</h2>
        {completed.length === 0 ? (
          <p className="dashboard-small-empty">Nothing completed yet.</p>
        ) : (
          <ul className="subjects">
            {completed.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
