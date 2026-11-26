import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  experimental: { serverActions: { bodySizeLimit: "37mb" } },
  allowedDevOrigins: process.env.ADMIN_DEV_HOST ? [process.env.ADMIN_DEV_HOST] : undefined,
  outputFileTracingIncludes: { "/admin/content": ["./public/images/**/*"] },
};

export default nextConfig;
