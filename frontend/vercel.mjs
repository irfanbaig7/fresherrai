import { env } from 'node:process';

const renderUrl = URL.parse(env.PREPOK_RENDER_URL?.trim() ?? '');
if (!renderUrl || renderUrl.protocol !== 'https:' || renderUrl.href !== `${renderUrl.origin}/`) {
  throw new Error('Set PREPOK_RENDER_URL to the Render gateway HTTPS origin.');
}
if (!env.VITE_FIREBASE_APIKEY?.trim()) {
  throw new Error('Set VITE_FIREBASE_APIKEY for this deployment.');
}
if (!env.VITE_RAZORPAY_KEY_ID?.trim().startsWith('rzp_test_')) {
  throw new Error('Set VITE_RAZORPAY_KEY_ID to a Razorpay Test Mode key.');
}
if (env.VITE_BACKEND_URL?.trim()) {
  throw new Error('Unset VITE_BACKEND_URL so the browser uses the same-origin API rewrite.');
}

export const config = {
  framework: 'vite',
  installCommand: 'npm ci',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  headers: [
    {
      source: '/(.*)',
      headers: [{ key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' }],
    },
  ],
  rewrites: [
    { source: '/api/:path*', destination: `${renderUrl.origin}/api/:path*` },
    {
      source: '/((?!api(?:/|$)|assets(?:/|$)).*)',
      has: [{ type: 'header', key: 'accept', value: '.*text/html.*' }],
      destination: '/index.html',
    },
  ],
};
