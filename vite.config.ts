import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

dotenv.config();

function buildStaticAdminVerifier(): {configured: boolean; salt: string; digest: string} {
  const rawPasscode = (process.env.ADMIN_PASSCODE || process.env.VITE_ADMIN_PASSCODE || '').trim();
  const rawUsername = (process.env.ADMIN_USERNAME || process.env.VITE_ADMIN_USERNAME || 'admin').trim();
  if (!rawPasscode) {
    return {configured: false, salt: '', digest: ''};
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const digest = crypto
    .createHash('sha256')
    .update(`${salt}:${rawUsername}:${rawPasscode}`)
    .digest('hex');
  return {configured: true, salt, digest};
}

export default defineConfig(() => {
  const disableHmr = process.env.DISABLE_HMR === 'true';
  const staticAdminVerifier = buildStaticAdminVerifier();

  return {
    base: './',
    define: {
      __STATIC_ADMIN_VERIFIER__: JSON.stringify(staticAdminVerifier),
    },
    plugins: [
      react(),
      tailwindcss(),
      ...(disableHmr
        ? [
            {
              name: 'disable-hmr-client-ws',
              apply: 'serve' as const,
              transform(code: string, id: string) {
                const normalizedId = id.replace(/\\/g, '/').split('?')[0];
                if (normalizedId.endsWith('/vite/dist/client/client.mjs')) {
                  const patched = code.replace(
                    /const transport = normalizeModuleRunnerTransport\([\s\S]*?\n\}\)\(\)\);/,
                    'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });',
                  );
                  if (patched !== code) {
                    return { code: patched, map: null };
                  }
                }
                return null;
              },
            },
          ]
        : []),
      // Copies src/assets into dist/ so relative URLs like
      // "./src/assets/images/..." still resolve in production builds and subpath hosts.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Prevent GitHub Pages Jekyll from ignoring files/folders
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.resolve(distDir, '.nojekyll'), '');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !disableHmr,
      ws: disableHmr ? (false as const) : undefined,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: disableHmr ? null : {},
    },
  };
});
