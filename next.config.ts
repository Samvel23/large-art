import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "largeart.org",
        pathname: "/items/**",
      },
    ],
  },
};

export default nextConfig;
