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
- **Bolt DB connection**: user has connected their Supabase project via Bolt's database integration. Bolt auto-fills the app's connection settings (project URL + public anon key) and locks them — no manual `.env` entry by the user is needed; the recreated `.env` template with commented placeholders is only a fallback that Bolt overrides at preview time.
- **Serria AI**: deployed and live; requires a server-side provider secret (`OPENAI_API_KEY` or `ANTHROPIC_API_KEY`) added via the Bolt database panel → Secrets — takes effect immediately, no redeploy. No provider key is ever exposed to the browser. Shows a clear "not connected" state until configured.
- **Workspace resets**: Bolt has wiped workspace files repeatedly; after any reset, reinstall dependencies, recreate the `.env` template, then re-verify typecheck and production build.
- Verified state: 8 database tables live with per-student privacy rules, storage bucket in place, Serria edge function deployed, typecheck passes, production build succeeds (re-verified after latest reset).

## Open questions & assumptions

- AI provider secret not yet added — Serria shows "not connected" until the user adds it via Bolt's Secrets panel.
- Unconfirmed whether the Supabase connection is fully registered to this Bolt project — if the preview errors on Supabase, user should verify the connection in the database panel and reload.
- Once the connection is confirmed: reload preview → sign-up screen → create account → full flow (subject, uploads, quiz).