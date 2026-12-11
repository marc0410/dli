import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/index.html", destination: "/" },
      { source: "/fiction.html", destination: "/fiction" },
      { source: "/correspondence.html", destination: "/correspondence" },
      { source: "/classic.html", destination: "/classic" },
      { source: "/excerpt.html", destination: "/excerpt" },
      { source: "/assets/:path*", destination: "/legacy/assets/:path*" },
      { source: "/books/:path*", destination: "/legacy/books/:path*" }
    ];
  }
};

export default nextConfig;
