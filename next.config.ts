import type { NextConfig } from "next";

// The backend lives on a different domain in production (Railway vs Vercel), so a session
// cookie it set directly would be a third-party cookie — Safari drops those. Proxying
// /api/* through this app keeps the cookie first-party.
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8090";

const nextConfig: NextConfig = {
  // The home service builds into its own folder so it never clobbers a running `next dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: false,
  rewrites: async () => [
    { source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` },
  ],
};

export default nextConfig;
