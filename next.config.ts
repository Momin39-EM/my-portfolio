import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy. Everything (scripts, fonts, images) is served from
// this site; next/font self-hosts the Google fonts at build time.
// 'unsafe-inline' scripts are needed for Next.js's inline bootstrap scripts on a
// statically rendered page (nonces would force dynamic rendering). Dev also
// needs 'unsafe-eval' and a websocket for hot reload.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000" }]),
];

// Monolith: one repo, one Vercel project. /api/py/* goes to the FastAPI
// function in api/index.py (Vercel) or to uvicorn on :8000 (local dev).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return [
      {
        source: "/api/py/:path*",
        destination: isDev
          ? `${process.env.API_DEV_URL ?? "http://127.0.0.1:8000"}/api/py/:path*`
          : "/api/",
      },
    ];
  },
};

export default nextConfig;
