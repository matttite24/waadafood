"use node";
import { action, internalAction } from "./_generated/server";
import type { ActionCtx } from "./_generated/server";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { sendNotification, setVapidDetails } from "web-push";

type Payload = { title: string; body: string; url: string; tag: string };

/** Envía un aviso a todos los navegadores del comercio. Nunca lanza: un aviso fallido no debe tumbar un pedido. */
async function sendToStore(ctx: ActionCtx, storeId: Id<"stores">, payload: Payload): Promise<{ sent: number }> {
    const pub = process.env.VAPID_PUBLIC_KEY;
    const priv = process.env.VAPID_PRIVATE_KEY;
    if (!pub || !priv) return { sent: 0 };
    setVapidDetails(process.env.VAPID_SUBJECT ?? "https://waadafood.com", pub, priv);
    const subs = await ctx.runQuery(internal.push.listForStore, { storeId });
    let sent = 0;
    await Promise.all(subs.map(async (s) => {
        try {
            await sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 60 * 60, urgency: "high" });
            sent++;
        } catch (e) {
            const code = (e as { statusCode?: number }).statusCode;
            if (code === 404 || code === 410) await ctx.runMutation(internal.push.removeDead, { endpoint: s.endpoint });
        }
    }));
    return { sent };
}

/** Pedido nuevo → aviso al teléfono del dueño. Con el límite gratuito pasado no se revela el detalle. */
export const notifyOrder = internalAction({
    args: { storeId: v.id("stores"), code: v.string(), total: v.number(), name: v.string(), locked: v.boolean() },
    handler: async (ctx, a) => {
        await sendToStore(ctx, a.storeId, a.locked
            ? { title: `Pedido nuevo #${a.code}`, body: "Llegó a tu WhatsApp. Activa Pro para verlo aquí.", url: "/pedidos", tag: a.code }
            : { title: `Pedido nuevo #${a.code}`, body: `${a.name} · $${a.total.toFixed(2)}`, url: "/pedidos", tag: a.code });
    },
});

/** Botón «Enviar aviso de prueba» de Cuenta: comprueba de punta a punta que el teléfono recibe avisos. */
export const sendTest = action({
    args: {},
    handler: async (ctx): Promise<{ sent: number }> => {
        const store = await ctx.runQuery(api.stores.getMine, {});
        if (!store) throw new Error("No autenticado o sin comercio");
        return await sendToStore(ctx, store._id, { title: "Así te avisaremos", body: "Cuando llegue un pedido, sonará esto.", url: "/pedidos", tag: "prueba" });
    },
});
