import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const disableHmr = process.env.DISABLE_HMR === 'true';

  return {
    base: './',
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
