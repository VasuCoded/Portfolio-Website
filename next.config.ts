import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every image on the site is a small, static asset (the avatar and four
  // channel logos). Serving them directly — instead of through the on-demand
  // optimizer — keeps things simple and reliable, and is plenty fast at these
  // file sizes.
  images: { unoptimized: true },
  // ssh2 (the #labs feed) has optional native parts; keep it out of the bundle.
  serverExternalPackages: ["ssh2"],
};

export default nextConfig;
