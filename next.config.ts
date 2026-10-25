import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds de verificação usam outra pasta para não derrubar o `npm run dev` aberto
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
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
