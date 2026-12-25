import type { NextConfig } from "next";

/**
 * Express is the single security boundary. Every `/api/*` request (including
 * Better Auth at `/api/auth/*`) is proxied to it from the app origin so
 * session cookies and OAuth callbacks stay first-party.
 */
function resolveApiUrl(): string {
  const raw = process.env.API_URL;
  if (!raw) {
    throw new Error(
      "API_URL is not set. Add API_URL (the Express origin, e.g. http://localhost:4000) to .env.local.",
    );
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("API_URL must be a valid http(s) origin URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("API_URL must use http or https.");
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error("API_URL must be an origin without a path, query or hash.");
  }

  return url.origin;
}

const apiUrl = resolveApiUrl();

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
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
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
