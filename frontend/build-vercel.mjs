import { writeFile } from 'node:fs/promises';
import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { build, loadEnv } from 'vite';

const root = fileURLToPath(new URL('./', import.meta.url));
const output = new URL('./.vercel/output/', import.meta.url);
const frontendEnv = loadEnv('production', root);
const renderUrl = URL.parse(env.PREPOK_RENDER_URL?.trim() ?? '');

if (!renderUrl || renderUrl.protocol !== 'https:' || renderUrl.href !== `${renderUrl.origin}/`) {
  throw new Error('Set PREPOK_RENDER_URL to the Render gateway HTTPS origin.');
}
if (!frontendEnv.VITE_FIREBASE_APIKEY?.trim()) {
  throw new Error('Set VITE_FIREBASE_APIKEY for this deployment.');
}
if (!frontendEnv.VITE_RAZORPAY_KEY_ID?.trim().startsWith('rzp_test_')) {
  throw new Error('Set VITE_RAZORPAY_KEY_ID to a Razorpay Test Mode key.');
}
if (frontendEnv.VITE_BACKEND_URL?.trim()) {
  throw new Error('Unset VITE_BACKEND_URL so the browser uses the same-origin API rewrite.');
}

await build({
  root,
  build: { outDir: fileURLToPath(new URL('static/', output)) },
});

const apiPath = '^(/api(?:/.*)?)$';
const apiRoute = renderUrl.hostname === 'prepok.invalid'
  ? { src: apiPath, status: 503 }
  : { src: apiPath, dest: `${renderUrl.origin}$1` };

const config = {
  version: 3,
  routes: [
    {
      src: '/.*',
      headers: { 'Cross-Origin-Opener-Policy': 'same-origin-allow-popups' },
      continue: true,
    },
    { handle: 'filesystem' },
    apiRoute,
    { src: '^/$', dest: '/index.html', methods: ['GET', 'HEAD'] },
    {
      src: '^/(?!api(?:/|$)|assets(?:/|$)).*$',
      methods: ['GET', 'HEAD'],
      has: [{ type: 'header', key: 'accept', value: '.*text/html.*' }],
      dest: '/index.html',
    },
  ],
};

await writeFile(new URL('config.json', output), JSON.stringify(config, null, 2) + '\n');
