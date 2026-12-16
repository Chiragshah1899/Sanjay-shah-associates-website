import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  async redirects() {
    // Addresses from the previous website.
    return [
      { source: "/testfabindia", destination: "/products/stained-fabrics", permanent: true },
      { source: "/testfabindia/:rest*", destination: "/products/stained-fabrics", permanent: true },
      { source: "/brochures/:file*", destination: "/downloads", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/products/dishwasher-plates", destination: "/products/stain-tiles", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
    ];
  },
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
