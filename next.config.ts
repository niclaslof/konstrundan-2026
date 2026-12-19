import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bilderna är redan nedskalade av scripts/import_oskg_2027.py och serveras som de är.
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ["@vis.gl/react-google-maps"],
  },
};

export default nextConfig;
