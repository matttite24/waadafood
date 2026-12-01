// Service worker del panel de Waada: recibe los avisos de pedidos aunque la app esté cerrada.
// No guarda nada en caché a propósito: el panel siempre debe mostrar datos al día.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
    let d = {};
    try { d = event.data ? event.data.json() : {}; } catch { /* aviso sin datos */ }
    event.waitUntil(
        self.registration.showNotification(d.title || "Pedido nuevo", {
            body: d.body || "Abre Waada para verlo.",
            tag: d.tag || "pedido",
            renotify: true,
            icon: "/icon-192.png",
            badge: "/badge-96.png",
            vibrate: [200, 100, 200, 100, 300],
            data: { url: d.url || "/pedidos" },
        }),
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || "/pedidos";
    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
            for (const c of list) {
                if ("focus" in c) { c.focus(); if ("navigate" in c) c.navigate(url).catch(() => {}); return; }
            }
            return self.clients.openWindow(url);
        }),
    );
});
