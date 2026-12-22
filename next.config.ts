import type { NextConfig } from "next";
import path from "node:path";

// Every page is static, so the build is a folder of files (`out/`) that any
// host can serve. Cloudflare serves it for malifranzese.com (wrangler.jsonc).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
