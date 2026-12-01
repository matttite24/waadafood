/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_CONVEX_URL: string;
    readonly VITE_KINDE_CLIENT_ID: string;
    readonly VITE_KINDE_DOMAIN: string;
    readonly VITE_KIOSKO_URL: string;
    readonly VITE_VAPID_PUBLIC_KEY: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
