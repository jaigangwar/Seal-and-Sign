import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
    if (process.env.VERCEL_ENV === 'production') {
      const health = await fetch(new URL('/health', api.origin), { signal: AbortSignal.timeout(60000) });
      if (!health.ok || (await health.json()).schemaVersion !== 3) {
        throw new Error('Deploy the matching enquiry API and verify its readiness before publishing the frontend.');
      }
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
