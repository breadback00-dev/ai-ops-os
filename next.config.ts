import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @react-pdf/renderer uses canvas/node APIs — must run in Node.js runtime, not Edge
  serverExternalPackages: ["@react-pdf/renderer", "@prisma/client", "prisma"],
};

export default nextConfig;
