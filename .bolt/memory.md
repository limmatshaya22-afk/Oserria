# Project memory

## Product intent & audience

- **Serria** — a study app for students: subjects, document uploads, AI Q&A grounded in uploaded materials, topic reading, quizzes, progress tracking, and a task planner.
- Key differentiator: honesty/trust — AI answers cite exact source documents; general-knowledge additions are clearly labelled; auto-organisation only uses headings actually present in documents; scanned files with no selectable text are flagged "cannot study from" rather than invented content.

## Brand personality & voice

- Honest, transparent, student-trustworthy tone (e.g., "Serria cannot study from it", clear "not connected" states).
- Named AI persona: **Serria**.
- Brand mark: the 'oS' mark.

## Visual design & UX direction

- Palette: cream background with navy and gold accents (original look, deliberately preserved).
- Typography: **DM Sans** (body) + **Instrument Serif** (display/headings).
- Fully responsive, mobile through desktop.
- UX patterns: embedded PDF viewer and inline text previews; per-file upload progress and result reporting; quiz answers hidden until submit, then each answer shows the source sentence; dashboard with streaks, quiz averages, "areas to revisit", and a dated task planner.

## Decisions, constraints & rationale

- **Auth**: email/password sign-up/sign-in via Supabase; data isolation per signed-in student enforced at the database level (RLS), not just UI.
- **Uploads**: multi-file upload (PDF, Word, PowerPoint, plain text), 25 MB per file, client-side reading/head parsing for auto-organisation into units/topics.
- **Serria AI**: deployed and live; requires a server-side provider secret (`OPENAI_API_KEY` or `ANTHROPIC_API_KEY`) — no provider key is ever exposed to the browser. Shows a clear "not connected" state until configured.
- **Environment**: the app expects a root `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (values must come from the user's Supabase project API settings; never store actual values in memory). These were wiped by an earlier rollback; preview cannot start until restored.
- Legacy prototype folders intentionally left in place to protect a verified working build; optional cleanup later.
- Verified state: dependencies install, TypeScript typecheck passes, production build succeeds.

## Open questions & assumptions

- Waiting on user to restore the two Supabase `.env` values (or provide them) so the preview can run.
- AI provider secret not yet added — Serria shows "not connected" until then.
- Whether to clean up leftover legacy prototype folders is undecided.
- Assumption: user has access to their Supabase project's API settings to retrieve the URL and anon key.