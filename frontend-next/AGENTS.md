 HEAD
<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Repository Agent Guidance

This file gives concise, actionable instructions for AI coding agents working in this workspace. Link-first: prefer linking existing docs rather than copying them.

Quick links
- Backend overview: [backend/README.md](backend/README.md)
- Frontend agent notes: [frontend-next/AGENTS.md](frontend-next/AGENTS.md)
- Frontend scripts: [frontend-next/package.json](frontend-next/package.json)

Run & test (local)
- Backend (Django): `python manage.py runserver`, `python manage.py migrate`, `python manage.py test`
- Frontend (Next.js): `npm run dev`, `npm run build`, `npm run lint`

Key repo conventions
- Backend uses Django + DRF and supports dual-language fields; see backend/README.md for details.
- Frontend uses Next.js (note frontend-specific agent rules in frontend-next/AGENTS.md).
- Link, don't embed: prefer referencing docs in this repo when possible.

Guidance for the argument: "antigravity"
- I found no direct references to the term "antigravity" in the codebase. If you want agents to work on an area called "antigravity":
  - Search the workspace for the term first (grep/IDE search).
  - Look in `frontend-next/src` for new UI features and `backend/api` (or `backend/api/views.py`, `backend/api/models.py`) for backend services.
  - Ask the user before creating new top-level modules or DB schemas.

PR & change rules
- Keep changes minimal and focused. Run the backend tests and frontend lint before submitting a PR.
- When uncertain about architecture or data migrations, open a short design note and request review.

If something's missing or you want a specialized instruction file (e.g., separate frontend/backend agents), ask and I'll create it.
 e5a1793b65bb465d18ca906600cd2efff9e11206
