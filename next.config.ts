import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Rute kanonik dipertahankan sesuai AGENTS.md. Alias lama tetap hidup
  // agar tautan di konten/komponen tidak pernah 404.
  async rewrites() {
    return [
      { source: "/app/storefront/:slug", destination: "/s/:slug" },
      { source: "/app/storefront/:slug/item/:id", destination: "/s/:slug/item/:id" },
      { source: "/app/seller", destination: "/seller/new" },
      { source: "/app/seller/dashboard/:id", destination: "/seller/dashboard/:id" },
    ];
  },
};

export default nextConfig;
