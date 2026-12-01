import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { requireOwnerId, getOwnerId } from "./auth";

const MAX_SUBS_PER_STORE = 8; // un par de teléfonos y alguna computadora

async function myStore(ctx: QueryCtx | MutationCtx) {
    const ownerId = await getOwnerId(ctx);
    if (!ownerId) return null;
    return await ctx.db.query("stores").withIndex("by_owner", (q) => q.eq("ownerId", ownerId)).first();
}

/** Guarda el permiso de avisos de ESTE navegador. Un mismo endpoint nunca queda en dos comercios. */
export const subscribe = mutation({
    args: { endpoint: v.string(), p256dh: v.string(), auth: v.string() },
    handler: async (ctx, { endpoint, p256dh, auth }) => {
        await requireOwnerId(ctx);
        const store = await myStore(ctx);
        if (!store) throw new Error("Comercio no encontrado");
        if (!/^https:\/\/.{10,900}$/.test(endpoint) || p256dh.length > 200 || auth.length > 100) throw new Error("Suscripción inválida");

        const same = await ctx.db.query("pushSubs").withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint)).collect();
        for (const s of same) await ctx.db.delete(s._id);

        const mine = await ctx.db.query("pushSubs").withIndex("by_store", (q) => q.eq("storeId", store._id)).collect();
        if (mine.length >= MAX_SUBS_PER_STORE) {
            const oldest = mine.sort((a, b) => a.createdAt - b.createdAt)[0];
            await ctx.db.delete(oldest._id);
        }
        await ctx.db.insert("pushSubs", { storeId: store._id, endpoint, keys: { p256dh, auth }, createdAt: Date.now() });
    },
});

/** Quita los avisos de este navegador (solo si son del comercio del usuario). */
export const unsubscribe = mutation({
    args: { endpoint: v.string() },
    handler: async (ctx, { endpoint }) => {
        await requireOwnerId(ctx);
        const store = await myStore(ctx);
        if (!store) return;
        const rows = await ctx.db.query("pushSubs").withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint)).collect();
        for (const s of rows) if (s.storeId === store._id) await ctx.db.delete(s._id);
    },
});

/** ¿Este navegador sigue suscrito? (el panel lo compara con su propio endpoint) */
export const isSubscribed = query({
    args: { endpoint: v.string() },
    handler: async (ctx, { endpoint }) => {
        const store = await myStore(ctx);
        if (!store) return false;
        const rows = await ctx.db.query("pushSubs").withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint)).collect();
        return rows.some((s) => s.storeId === store._id);
    },
});

/** Solo para el envío: suscripciones del comercio. */
export const listForStore = internalQuery({
    args: { storeId: v.id("stores") },
    handler: async (ctx, { storeId }) => {
        const rows = await ctx.db.query("pushSubs").withIndex("by_store", (q) => q.eq("storeId", storeId)).collect();
        return rows.map((s) => ({ endpoint: s.endpoint, keys: s.keys }));
    },
});

/** Un aviso que el navegador rechaza con 404/410 es una suscripción muerta: se limpia. */
export const removeDead = internalMutation({
    args: { endpoint: v.string() },
    handler: async (ctx, { endpoint }) => {
        const rows = await ctx.db.query("pushSubs").withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint)).collect();
        for (const s of rows) await ctx.db.delete(s._id);
    },
});
