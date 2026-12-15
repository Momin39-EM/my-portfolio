"""FastAPI backend for the portfolio.

Deployed on Vercel as a Python serverless function; Next.js rewrites
/api/py/* to this app (see next.config.ts). Locally it runs on :8000.
"""

import json
import logging
import os
import re
import smtplib
import time
from collections import defaultdict, deque
from email.message import EmailMessage
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field, field_validator

log = logging.getLogger("portfolio")

PROFILE_PATH = Path(__file__).resolve().parent.parent / "content" / "profile.json"
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

def _flag(name: str) -> bool:
    return os.getenv(name, "").strip().lower() in {"1", "true", "yes", "on"}


# Interactive docs are for local development only. Vercel sets VERCEL_ENV on
# every deployment, so docs are off there unless ENABLE_API_DOCS is set.
DOCS_ENABLED = os.getenv("VERCEL_ENV") is None or _flag("ENABLE_API_DOCS")

# The contact form is hidden on the site for now, so the endpoint is off unless
# CONTACT_ENABLED is set. Otherwise it would still accept scripted submissions.
CONTACT_ENABLED = _flag("CONTACT_ENABLED")

app = FastAPI(
    title="Portfolio API",
    docs_url="/api/py/docs" if DOCS_ENABLED else None,
    redoc_url=None,
    openapi_url="/api/py/openapi.json" if DOCS_ENABLED else None,
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    if not request.url.path.startswith("/api/py/docs"):
        # JSON responses never need to be framed or run scripts.
        response.headers.setdefault("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
    return response


def load_profile() -> dict:
    with PROFILE_PATH.open(encoding="utf-8") as f:
        return json.load(f)


@app.get("/api/py/health")
def health():
    return {"status": "ok"}


@app.get("/api/py/profile")
def profile():
    return load_profile()


@app.get("/api/py/projects")
def projects(tag: str | None = None):
    items = load_profile()["projects"]
    if tag:
        items = [p for p in items if tag.lower() in (t.lower() for t in p["tags"])]
    return items


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    # Honeypot: real users never see this field, bots tend to fill it.
    website: str = ""

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        v = v.strip()
        if not EMAIL_RE.match(v):
            raise ValueError("Enter a valid email address")
        return v


# Best-effort per-instance rate limit. Serverless instances don't share
# memory, so this only slows down naive spam; use Upstash/Redis for real limits.
_hits: dict[str, deque] = defaultdict(deque)
RATE_LIMIT, RATE_WINDOW = 5, 600


def _rate_limited(ip: str) -> bool:
    now = time.time()
    q = _hits[ip]
    while q and now - q[0] > RATE_WINDOW:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        return True
    q.append(now)
    return False


async def contact(body: ContactIn, request: Request):
    if body.website:
        return {"ok": True}  # silently drop bots

    ip = (request.headers.get("x-forwarded-for") or "").split(",")[0].strip() or "unknown"
    if _rate_limited(ip):
        raise HTTPException(429, "Too many messages. Please try again later.")

    to_addr = os.getenv("CONTACT_TO_EMAIL")
    smtp_user, smtp_pass = os.getenv("SMTP_USER"), os.getenv("SMTP_PASSWORD")
    api_key = os.getenv("RESEND_API_KEY")
    not_sent = "Messaging isn't available right now. Please email me directly."

    if not to_addr or not ((smtp_user and smtp_pass) or api_key):
        # Fail loudly: never tell the visitor a message was sent when it wasn't.
        log.error("Contact delivery not configured; message from %s not sent", body.email)
        raise HTTPException(503, not_sent)

    subject = f"Portfolio message from {body.name}"
    text = f"From: {body.name} <{body.email}>\n\n{body.message}"

    if smtp_user and smtp_pass:
        try:
            await run_in_threadpool(_send_smtp, smtp_user, smtp_pass, to_addr, body.email, subject, text)
        except Exception:
            log.exception("SMTP send failed")
            raise HTTPException(502, not_sent)
        return {"ok": True}

    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "from": os.getenv("CONTACT_FROM_EMAIL", "Portfolio <onboarding@resend.dev>"),
                "to": [to_addr],
                "reply_to": body.email,
                "subject": subject,
                "text": text,
            },
        )
    if r.status_code >= 300:
        log.error("Resend failed: %s %s", r.status_code, r.text[:300])
        raise HTTPException(502, not_sent)
    return {"ok": True}


def _send_smtp(user: str, password: str, to_addr: str, reply_to: str, subject: str, text: str) -> None:
    """Send via SMTP (defaults to Gmail; needs a Google App Password, not the account password)."""
    msg = EmailMessage()
    msg["From"] = f"Portfolio <{user}>"
    msg["To"] = to_addr
    msg["Reply-To"] = reply_to
    msg["Subject"] = subject
    msg.set_content(text)
    host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    port = int(os.getenv("SMTP_PORT", "465"))
    with smtplib.SMTP_SSL(host, port, timeout=15) as s:
        s.login(user, password)
        s.send_message(msg)


# Only expose the endpoint when the contact form is switched on.
if CONTACT_ENABLED:
    app.post("/api/py/contact")(contact)
