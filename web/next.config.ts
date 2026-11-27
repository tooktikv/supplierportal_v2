import type { NextConfig } from "next";
import path from "node:path";

// `STATIC_EXPORT=1 npm run build` writes a plain static site to out/ for offline demos.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // Hide the dev-only Next.js "N" button; compile/runtime errors are still shown.
  devIndicators: false,
  // Keep tracing inside web/ even if a lockfile exists higher up the tree.
  outputFileTracingRoot: path.resolve(process.cwd()),
  // Cache Components / PPR cannot be combined with output: "export".
  ...(staticExport
    ? {
        output: "export",
        trailingSlash: true,
        distDir: ".next-export",
        turbopack: { resolveAlias: { "next/navigation": "./src/lib/offline-navigation.ts" } },
      }
    : {
        // Block the device-location API so a supplier's current position is never read into the form.
        headers: async () => [{ source: "/:path*", headers: [{ key: "Permissions-Policy", value: "geolocation=()" }] }],
        cacheComponents: true,
        partialPrefetching: true,
        // Only validate segments that export `instant`; hides the dev-only "Insight" badge.
        experimental: { instantInsights: { validationLevel: "manual-warning" } },
      }),
};

export default nextConfig;
