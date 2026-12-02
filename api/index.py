"""FastAPI backend for the portfolio.

Deployed on Vercel as a Python serverless function; Next.js rewrites
/api/py/* to this app (see next.config.ts). Locally it runs on :8000.
"""

import json
import logging
import os
import re
import time
from collections import defaultdict, deque
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, field_validator

log = logging.getLogger("portfolio")

PROFILE_PATH = Path(__file__).resolve().parent.parent / "content" / "profile.json"
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

app = FastAPI(
    title="Portfolio API",
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)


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


@app.post("/api/py/contact")
async def contact(body: ContactIn, request: Request):
    if body.website:
        return {"ok": True}  # silently drop bots

    ip = (request.headers.get("x-forwarded-for") or "").split(",")[0].strip() or "unknown"
    if _rate_limited(ip):
        raise HTTPException(429, "Too many messages. Please try again later.")

    api_key = os.getenv("RESEND_API_KEY")
    to_addr = os.getenv("CONTACT_TO_EMAIL")
    if not (api_key and to_addr):
        log.warning("Contact delivery not configured; message from %s dropped", body.email)
        return {"ok": True, "delivered": False}

    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "from": os.getenv("CONTACT_FROM_EMAIL", "Portfolio <onboarding@resend.dev>"),
                "to": [to_addr],
                "reply_to": body.email,
                "subject": f"Portfolio message from {body.name}",
                "text": f"From: {body.name} <{body.email}>\n\n{body.message}",
            },
        )
    if r.status_code >= 300:
        log.error("Resend failed: %s %s", r.status_code, r.text[:300])
        raise HTTPException(502, "Could not send your message. Please email me directly.")
    return {"ok": True, "delivered": True}
