import type { NextConfig } from "next";

// The backend lives on a different domain in production (Railway vs Vercel), so a session
// cookie it set directly would be a third-party cookie — Safari drops those. Proxying
// /api/* through this app keeps the cookie first-party.
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8090";

const nextConfig: NextConfig = {
  devIndicators: false,
  rewrites: async () => [
    { source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` },
  ],
};

export default nextConfig;
