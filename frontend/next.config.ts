import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep the title and metadata in the initial head during navigation and hydration.
  htmlLimitedBots: /.*/,
  outputFileTracingRoot: __dirname,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async rewrites() {
    const origin = process.env.API_ORIGIN || process.env.NEXT_PUBLIC_API_URL;
    if (process.env.NODE_ENV === 'production' && !origin) {
      throw new Error('Set API_ORIGIN before building.');
    }
    const api = new URL(origin || 'http://localhost:4000');
    if (!['https:', 'http:'].includes(api.protocol) || api.username || api.password ||
        (process.env.VERCEL_ENV === 'production' && (api.protocol !== 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(api.hostname)))) {
      throw new Error('Configure the deployed API HTTPS origin.');
    }
    return [{ source: '/api/v1/:path*', destination: api.origin + '/api/v1/:path*' }];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
};

export default nextConfig;
