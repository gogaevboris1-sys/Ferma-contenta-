import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @resvg/resvg-js ships a native .node binding that Turbopack can't bundle.
  // Load it from node_modules at runtime instead.
  serverExternalPackages: ["@resvg/resvg-js"],
};

export default nextConfig;
