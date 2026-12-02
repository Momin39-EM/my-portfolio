import type { NextConfig } from "next";

// Monolith: one repo, one Vercel project. /api/py/* goes to the FastAPI
// function in api/index.py (Vercel) or to uvicorn on :8000 (local dev).
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/py/:path*",
        destination:
          process.env.NODE_ENV === "development"
            ? `${process.env.API_DEV_URL ?? "http://127.0.0.1:8000"}/api/py/:path*`
            : "/api/",
      },
    ];
  },
};

export default nextConfig;
