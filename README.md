# my-portfolio

Personal portfolio: **Next.js 15 (App Router, Tailwind v4)** frontend and a **FastAPI** backend in one repo, deployed as one Vercel project.

```
app/, components/   Next.js UI (statically rendered)
api/index.py        FastAPI app → Vercel Python function, served at /api/py/*
content/profile.json  Single source of truth for all résumé content
public/             Static files (add resume.pdf and profile photo here)
```

`next.config.ts` rewrites `/api/py/*` to uvicorn on `:8000` in development and to the Python function on Vercel.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/py/health` | Health check |
| GET | `/api/py/profile` | Full profile JSON |
| GET | `/api/py/projects?tag=groq` | Projects, optionally filtered by tag |
| POST | `/api/py/contact` | Contact form (validated, honeypot, rate-limited, emails via Resend) |

Interactive docs: `/api/py/docs`.

## Run locally

```bash
npm install
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt   # needs python3-venv
npm run dev    # Next on :3000 + FastAPI on :8000
```

## Deploy to Vercel

1. Import the GitHub repo in Vercel (framework preset: Next.js). No other settings needed.
2. Optional, for contact-form email: set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` (see `.env.example`). Without them the form still succeeds but messages are only logged.

## Editing content

Change `content/profile.json`; the page and the API both read it.
