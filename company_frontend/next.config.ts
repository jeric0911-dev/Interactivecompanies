import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure proper page resolution
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://api.interactivecompanies.co.uk/api/:path*',
        // destination: 'http://localhost:3001/api/:path*',
      },
    ];
  },
};

export default nextConfig;
