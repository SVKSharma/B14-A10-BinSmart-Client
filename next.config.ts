import type { NextConfig } from "next";

/**
 * Express is the single security boundary. Every `/api/*` request (including
 * Better Auth at `/api/auth/*`) is proxied to it from the app origin by
 * `src/app/api/[...path]/route.ts` at request time so session cookies and
 * OAuth callbacks stay first-party and builds do not depend on API_URL.
 */
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co",
        port: "",
        pathname: "/**",
        search: "",
      },
      {
        // Google OAuth profile avatars (e.g. lh3.googleusercontent.com).
        protocol: "https",
        hostname: "*.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
