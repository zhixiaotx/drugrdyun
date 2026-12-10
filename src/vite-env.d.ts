/// <reference types="vite/client" />

interface StaticAdminVerifier {
  configured: boolean;
  salt: string;
  digest: string;
}

declare const __STATIC_ADMIN_VERIFIER__: StaticAdminVerifier;
declare const __APP_VERSION__: string;
declare const __BUILD_TIME__: string;

