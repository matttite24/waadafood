import { useCallback, useEffect, useState } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "@convex/_generated/api";

const KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

/** Convierte la clave pública VAPID (base64url) al formato que pide el navegador. */
function keyBytes(b64: string): Uint8Array {
    const pad = "=".repeat((4 - (b64.length % 4)) % 4);
    const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export type PushState =
    | "unsupported"   // el navegador no sabe de avisos
    | "needs-install" // iPhone: solo funciona con la app instalada en la pantalla de inicio
    | "denied"        // el usuario los bloqueó en el navegador
    | "off"           // se pueden activar
    | "on";           // activos en este dispositivo

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

/** Estado y acciones de los avisos de pedidos (push) y de la instalación del panel como app. */
export function usePush() {
    const subscribe = useMutation(api.push.subscribe);
    const unsubscribe = useMutation(api.push.unsubscribe);
    const sendTest = useAction(api.pushSend.sendTest);
    const [state, setState] = useState<PushState>("off");
    const [install, setInstall] = useState<InstallEvent | null>(null);
    const [busy, setBusy] = useState(false);

    const refresh = useCallback(async () => {
        if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
            setState(isIOS() && !isStandalone() ? "needs-install" : "unsupported");
            return;
        }
        if (isIOS() && !isStandalone()) return setState("needs-install");
        if (Notification.permission === "denied") return setState("denied");
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        setState(sub && Notification.permission === "granted" ? "on" : "off");
    }, []);

    useEffect(() => { void refresh(); }, [refresh]);
    useEffect(() => {
        const onPrompt = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
        const onInstalled = () => setInstall(null);
        window.addEventListener("beforeinstallprompt", onPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
    }, []);

    /** Debe llamarse desde un toque: los navegadores no dejan pedir permiso por su cuenta. */
    async function enable(): Promise<"ok" | "denied" | "error"> {
        setBusy(true);
        try {
            const perm = await Notification.requestPermission();
            if (perm !== "granted") { setState(perm === "denied" ? "denied" : "off"); return perm === "denied" ? "denied" : "error"; }
            const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js"));
            await navigator.serviceWorker.ready;
            const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(KEY) as BufferSource }));
            const j = sub.toJSON();
            await subscribe({ endpoint: sub.endpoint, p256dh: j.keys?.p256dh ?? "", auth: j.keys?.auth ?? "" });
            setState("on");
            return "ok";
        } catch {
            return "error";
        } finally {
            setBusy(false);
        }
    }

    async function disable() {
        setBusy(true);
        try {
            const reg = await navigator.serviceWorker.getRegistration();
            const sub = await reg?.pushManager.getSubscription();
            if (sub) { await unsubscribe({ endpoint: sub.endpoint }); await sub.unsubscribe(); }
            setState("off");
        } finally {
            setBusy(false);
        }
    }

    async function installApp() {
        if (!install) return;
        await install.prompt();
        await install.userChoice;
        setInstall(null);
    }

    return {
        state, busy, enable, disable, sendTest,
        canInstall: !!install && !isStandalone(),
        installApp,
        standalone: typeof window !== "undefined" && isStandalone(),
        ios: typeof window !== "undefined" && isIOS(),
    };
}
