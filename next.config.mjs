/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        // Allow Supabase Storage public URLs for avatars, logos, documents, etc.
        hostname: '*.supabase.co',
      },
    ],
  },
  // Baseline security headers for production. Not a substitute for a full
  // CSP, but a sane default for a dashboard app that embeds no third-party
  // iframes and doesn't need to be framed itself.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
