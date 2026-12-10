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
  const rawUsername = (process.env.ADMIN_USERNAME || process.env.VITE_ADMIN_USERNAME || 'admin')
    .trim()
    .toLowerCase();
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

function resolveAppVersion(): string {
  const pkgPath = path.resolve(import.meta.dirname, 'package.json');
  let baseVersion = '1.0.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const cleaned = String(pkg.version || '1.0.0').trim().replace(/^v/i, '').split(/[+-]/)[0];
    if (/^\d+\.\d+\.\d+$/.test(cleaned) && cleaned !== '0.0.0') {
      baseVersion = cleaned;
    }
  } catch {
    // keep default
  }

  const envVer = (process.env.APP_VERSION || process.env.VITE_APP_VERSION || '')
    .trim()
    .replace(/^v/i, '')
    .split(/[+-]/)[0];
  if (/^\d+\.\d+\.\d+$/.test(envVer)) {
    return envVer;
  }

  if (process.env.GITHUB_RUN_NUMBER) {
    const runNum = Math.max(1, Number.parseInt(process.env.GITHUB_RUN_NUMBER, 10) || 1);
    const [maj, min, pat] = baseVersion.split('.').map(Number);
    return `${maj}.${min}.${pat + runNum}`;
  }

  const commitSha = (
    process.env.CF_PAGES_COMMIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.COMMIT_REF ||
    ''
  ).trim();
  if (commitSha) {
    return `${baseVersion}+${commitSha.slice(0, 7)}`;
  }

  return baseVersion;
}

function formatBuildTime(): string {
  const d = new Date();
  const utc8 = new Date(d.getTime() + 8 * 60 * 60 * 1000);
  return utc8.toISOString().slice(0, 16).replace('T', ' ') + ' UTC+8';
}

export default defineConfig(() => {
  const disableHmr = process.env.DISABLE_HMR === 'true';
  const staticAdminVerifier = buildStaticAdminVerifier();
  const appVersion = resolveAppVersion();
  const buildTime = formatBuildTime();

  return {
    base: './',
    define: {
      __STATIC_ADMIN_VERIFIER__: JSON.stringify(staticAdminVerifier),
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_TIME__: JSON.stringify(buildTime),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-app-version-meta',
        transformIndexHtml(html: string) {
          return html.replace(
            '</head>',
            `  <meta name="app-version" content="v${appVersion}" />\n  </head>`,
          );
        },
      },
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
