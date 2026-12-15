# my-portfolio

Personal portfolio: **Next.js 15 (App Router, Tailwind v4)** frontend and a **FastAPI** backend in one repo, deployed as one Vercel project.

```
app/                 Next.js pages and global styles (palette lives in app/globals.css)
components/          Page sections: Hero, Portrait, Experience, Projects, Skills, Credentials, Contact
api/index.py         FastAPI app → Vercel Python function, served at /api/py/*
content/profile.json Single source of truth for all résumé content
public/              resume.pdf, portrait.png (background-removed portrait), topo.svg (portrait card background)
```

`next.config.ts` rewrites `/api/py/*` to the local FastAPI server in development and to the Python function on Vercel.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/py/health` | Health check |
| GET | `/api/py/profile` | Full profile JSON |
| GET | `/api/py/projects?tag=groq` | Projects, optionally filtered by tag |
| POST | `/api/py/contact` | Contact form: validated, honeypot, rate-limited, sent by email. **Only exists when `CONTACT_ENABLED=1`** |

Interactive docs: `/api/py/docs`, available locally only. On Vercel they are off unless `ENABLE_API_DOCS=1`.

## Security

- `next.config.ts` sends a Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`, a Referrer-Policy, a Permissions-Policy and (in production) HSTS, and hides `X-Powered-By`.
- The FastAPI app adds `nosniff` and a locked-down CSP to its JSON responses.
- The contact endpoint is off unless `CONTACT_ENABLED=1`. Its built-in rate limit is per server instance only, so add a shared limit (e.g. Vercel Firewall or Upstash) and a CAPTCHA before relying on it.

## Contact form email

The form emails messages to `CONTACT_TO_EMAIL`, with Reply-To set to the visitor. Set `CONTACT_ENABLED=1` to turn the endpoint on. If no sender is configured, the API returns **503** and the form shows an error, so a message is never silently lost.

Configure one sender (see `.env.example`):

- **Gmail SMTP (recommended):** `SMTP_USER` = your Gmail address, `SMTP_PASSWORD` = a Google **App Password** (Google Account → Security → 2-Step Verification → App passwords), not your normal password.
- **Resend:** `RESEND_API_KEY` and `CONTACT_FROM_EMAIL`. Used only when the SMTP variables are not set.

Locally, put these in `.env.local` (gitignored). On Vercel, add them under Project → Settings → Environment Variables.

## Run locally

```bash
npm install
cp .env.example .env.local        # then fill in the contact variables
```

Start the API on `:8000`, using either a venv (needs `python3-venv`):

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
npm run dev                       # Next on :3000 + FastAPI on :8000
```

or Docker, if Python packaging isn't available on the host:

```bash
docker run -d --rm --name portfolio-api --env-file .env.local \
  -p 127.0.0.1:8000:8000 -v "$PWD":/app:ro -w /app python:3.12-slim \
  sh -c 'pip install -q -r requirements-dev.txt && uvicorn api.index:app --host 0.0.0.0 --port 8000'
npm run next-dev
```

If ports 3000/8000 are taken, run the API on another port and point Next at it:

```bash
API_DEV_URL=http://127.0.0.1:8800 npx next dev -p 3100
```

## Deploy to Vercel

1. Import the GitHub repo in Vercel (framework preset: Next.js). No other settings needed.
2. Add the contact-form environment variables above.

## Editing content

- **Text:** everything (experience, projects, skills, links, publication, education) is in `content/profile.json`; the page and the API both read it. In experience highlights, `**text**` renders bold. The current job (`"end": null`) drives the "Current" tag and the NOW badge on the portrait.
- **Résumé:** replace `public/resume.pdf`.
- **Photo:** replace `public/portrait.png` with a 4:5 PNG (e.g. 960×1200) that has a transparent background.
