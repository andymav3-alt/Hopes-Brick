import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // ✅ Autorise l'accès depuis le réseau local (téléphone, tablette...)
  allowedDevOrigins: ['192.168.1.67', '192.168.1.*'],
};

export default nextConfig;