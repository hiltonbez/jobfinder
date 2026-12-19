import type { NextConfig } from 'next';
const dev = process.env.NODE_ENV === 'development';
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'", `connect-src 'self' https://cloudflareinsights.com${dev ? ' ws:' : ''}`, "form-action 'self'", "frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'"].join('; ');
const config: NextConfig = {
  output: 'standalone', poweredByHeader: false, devIndicators: false,
  serverExternalPackages: ['@electric-sql/pglite', 'pg', 'unpdf', 'mammoth'],
  outputFileTracingRoot: __dirname,
  outputFileTracingIncludes: { '/*': ['./migrations/**/*'] },
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
  headers: async () => [{ source: '/:path*', headers: [
    { key: 'Content-Security-Policy', value: csp }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' } ] }]
};
export default config;
