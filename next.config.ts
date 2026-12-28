import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.qrevo.net",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api.qrevo.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "qrevo.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.qrevo.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "food.vatrena.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "qrevo-system.vercel.app",
        pathname: "/images/**",
      },
    ],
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
