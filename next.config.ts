import type { NextConfig } from 'next';
const cdn = process.env.BUNNY_CDN_URL;
const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: cdn ? [{ protocol: 'https', hostname: new URL(cdn).hostname, pathname: '/**' }] : [], formats: ['image/avif', 'image/webp'] },
  async headers() { return [{ source: '/(.*)', headers: [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
  ] }]; }
};
export default nextConfig;
