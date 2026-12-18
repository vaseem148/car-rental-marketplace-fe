import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/** Where the FastAPI service runs. Browser calls to /api/* are proxied there, so cookies stay first-party. */
const API_URL = (process.env.API_URL ?? 'http://localhost:4004').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  // The Docker image runs the minimal standalone server; `pnpm start` and Vercel use the normal output.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
    qualities: [75],
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }];
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
