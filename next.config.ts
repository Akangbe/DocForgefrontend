import dns from "node:dns";
import type { NextConfig } from "next";

// Some sandboxed/containerized hosts intermittently fail getaddrinfo when
// Node tries IPv6 first with no real IPv6 route. Prefer IPv4 results to
// avoid flaky ENOTFOUND on outbound proxy requests to the backend.
dns.setDefaultResultOrder("ipv4first");

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://docfoge-u0rs.onrender.com";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${API_URL}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
