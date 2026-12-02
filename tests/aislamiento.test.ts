/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";

// Se cargan todas las funciones de Convex salvo la de avisos push (usa Node y no hace falta aquí).
const modules = import.meta.glob(["../convex/**/*.{ts,js}", "!../convex/pushSend.ts", "!../convex/**/*.d.ts"]);

const A = { subject: "kinde|usuario-a", issuer: "https://waadafood.kinde.com" };
const B = { subject: "kinde|usuario-b", issuer: "https://waadafood.kinde.com" };

async function setup() {
    const t = convexTest(schema, modules);
    const a = t.withIdentity(A);
    const b = t.withIdentity(B);
    await a.mutation(api.stores.getOrCreateMine, { name: "Local de A", waNumber: "0988200451" });
    await b.mutation(api.stores.getOrCreateMine, { name: "Local de B", waNumber: "0991112233" });
    const storeA = (await a.query(api.stores.getMine, {}))!;
    const storeB = (await b.query(api.stores.getMine, {}))!;
    return { t, a, b, storeA, storeB };
}

let n = 0;
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Código de pedido válido y distinto en cada llamada (4 caracteres del alfabeto del kiosko). */
const nextCode = () => { const k = ++n; return ALPHA[Math.floor(k / ALPHA.length ** 2) % ALPHA.length] + ALPHA[Math.floor(k / ALPHA.length) % ALPHA.length] + ALPHA[k % ALPHA.length] + "K"; };
const order = (slug: string, product: { id: string; variants: { id: string }[] }) => ({
    slug, sessionId: `sesion-de-prueba-${n + 1}`, code: nextCode(),
    productId: product.id, variantId: product.variants[0].id, picks: {},
    mode: "retiro" as const, name: "Cliente", payment: "efectivo" as const, clientTotal: 5,
});

describe("cada comercio solo ve lo suyo", () => {
    test("sin sesión no se ve nada", async () => {
        const { t } = await setup();
        expect(await t.query(api.stores.getMine, {})).toBeNull();
        expect(await t.query(api.orders.listMine, {})).toEqual([]);
        expect(await t.query(api.stats.summary, {})).toBeNull();
        await expect(t.mutation(api.stores.publish, {})).rejects.toThrow(/No autenticado/);
    });

    test("getMine devuelve el comercio de cada usuario", async () => {
        const { storeA, storeB } = await setup();
        expect(storeA.name).toBe("Local de A");
        expect(storeB.name).toBe("Local de B");
        expect(storeA._id).not.toBe(storeB._id);
    });

    test("B no ve, no cambia y no cuenta los pedidos de A", async () => {
        const { t, a, b } = await setup();
        await a.mutation(api.stores.publish, {});
        const storeA = (await a.query(api.stores.getMine, {}))!;
        const product = storeA.publishedMenu!.products[0];
        await t.mutation(internal.orders.create, order(storeA.slug, product));

        expect(await a.query(api.orders.listMine, {})).toHaveLength(1);
        expect(await b.query(api.orders.listMine, {})).toEqual([]);

        const [row] = await a.query(api.orders.listMine, {});
        await expect(b.mutation(api.orders.setStatus, { id: row._id, status: "confirmado" })).rejects.toThrow(/no encontrado/i);
        await a.mutation(api.orders.setStatus, { id: row._id, status: "confirmado" }); // A sí puede

        expect((await a.query(api.stats.summary, {}))!.month.orders).toBe(1);
        expect((await b.query(api.stats.summary, {}))!.month.orders).toBe(0);
    });

    test("B no puede usar fotos de A ni quedarse con su WhatsApp", async () => {
        const { b, storeA, storeB } = await setup();
        const menu = structuredClone(storeB.draftMenu);
        menu.products[0].image = { key: `${storeA._id}/0123456789`, widths: [480], lqip: "data:image/webp;base64,AAAA", w: 100, h: 100 };
        await expect(b.mutation(api.stores.saveDraft, { menu })).rejects.toThrow(/Foto inválida/);
        await expect(b.mutation(api.stores.updateWhatsApp, { waNumber: "0988200451" })).rejects.toThrow(/ya tiene una cuenta/);
        await expect(b.mutation(api.stores.getOrCreateMine, { name: "Otro", waNumber: "0988200451" })).resolves.toBe(storeB._id); // un usuario = un comercio
    });

    test("los avisos push de A no se pueden quitar ni leer desde B", async () => {
        const { a, b } = await setup();
        const endpoint = "https://fcm.googleapis.com/fcm/send/abcdefghijklmnop";
        await a.mutation(api.push.subscribe, { endpoint, p256dh: "k", auth: "a" });
        expect(await a.query(api.push.isSubscribed, { endpoint })).toBe(true);
        expect(await b.query(api.push.isSubscribed, { endpoint })).toBe(false);
        await b.mutation(api.push.unsubscribe, { endpoint });
        expect(await a.query(api.push.isSubscribed, { endpoint })).toBe(true); // B no pudo quitarlo
        await expect(a.mutation(api.push.subscribe, { endpoint: "http://inseguro.example/x", p256dh: "k", auth: "a" })).rejects.toThrow();
    });

    test("pausar solo afecta al comercio propio", async () => {
        const { a, b, t } = await setup();
        await a.mutation(api.stores.publish, {});
        await b.mutation(api.stores.publish, {});
        await a.mutation(api.stores.setPaused, { paused: true });
        const pa = await t.query(internal.stores.getPublishedBySlug, { slug: (await a.query(api.stores.getMine, {}))!.slug });
        const pb = await t.query(internal.stores.getPublishedBySlug, { slug: (await b.query(api.stores.getMine, {}))!.slug });
        expect(pa?.paused).toBe(true);
        expect(pb?.paused).toBe(false);
    });
});

describe("cambio de WhatsApp", () => {
    test("actualiza el número también en el menú publicado y desverifica", async () => {
        const { a } = await setup();
        await a.mutation(api.stores.publish, {});
        await a.mutation(api.stores.updateWhatsApp, { waNumber: "0997776655" });
        const s = (await a.query(api.stores.getMine, {}))!;
        expect(s.waNumber).toBe("593997776655");
        expect(s.publishedMenu!.store.phone).toBe("593997776655");
        expect(s.draftMenu.store.phone).toBe("593997776655");
        expect(s.waVerified).toBe(false);
        await expect(a.mutation(api.stores.updateWhatsApp, { waNumber: "123" })).rejects.toThrow(/no parece válido/);
    });
});

describe("cambio de enlace", () => {
    test("actualiza el enlace en el borrador y en lo publicado", async () => {
        const { a } = await setup();
        await a.mutation(api.stores.publish, {});
        await a.mutation(api.stores.updateSlug, { slug: "  Mi-Local-Nuevo " });
        const s = (await a.query(api.stores.getMine, {}))!;
        expect(s.slug).toBe("mi-local-nuevo");
        expect(s.draftMenu.store.slug).toBe("mi-local-nuevo");
        expect(s.publishedMenu!.store.slug).toBe("mi-local-nuevo");
    });

    test("rechaza enlaces ocupados, reservados o inválidos", async () => {
        const { a, b, storeB } = await setup();
        await expect(a.mutation(api.stores.updateSlug, { slug: storeB.slug })).rejects.toThrow(/ya está en uso/);
        await expect(a.mutation(api.stores.updateSlug, { slug: "admin" })).rejects.toThrow(/reservado/);
        await expect(a.mutation(api.stores.updateSlug, { slug: "a" })).rejects.toThrow(/letras minúsculas/);
        await expect(a.mutation(api.stores.updateSlug, { slug: "con espacio" })).rejects.toThrow(/letras minúsculas/);
        await expect(a.mutation(api.stores.updateSlug, { slug: "-guion" })).rejects.toThrow(/guion/);
        // B sigue con su enlace.
        expect((await b.query(api.stores.getMine, {}))!.slug).toBe(storeB.slug);
    });
});

describe("horario", () => {
    test("se guarda un horario válido y se rechaza uno roto", async () => {
        const { a, storeA } = await setup();
        const ok = structuredClone(storeA.draftMenu);
        ok.store.hours = Array.from({ length: 7 }, (_, i) => (i === 6 ? null : { open: "09:00", close: "21:00" }));
        await a.mutation(api.stores.saveDraft, { menu: ok });
        const bad = structuredClone(storeA.draftMenu);
        bad.store.hours = [{ open: "25:00", close: "21:00" }, null, null, null, null, null, null];
        await expect(a.mutation(api.stores.saveDraft, { menu: bad })).rejects.toThrow(/7 días|Horario inválido/);
        bad.store.hours = Array.from({ length: 7 }, () => ({ open: "09:00", close: "09:00" }));
        await expect(a.mutation(api.stores.saveDraft, { menu: bad })).rejects.toThrow(/Horario inválido/);
    });
});

describe("plan gratuito: 30 pedidos y premio por perfil completo", () => {
    async function fill(t: Awaited<ReturnType<typeof setup>>["t"], slug: string, product: { id: string; variants: { id: string }[] }, count: number) {
        for (let i = 0; i < count; i++) await t.mutation(internal.orders.create, order(slug, product));
    }

    test("desde el pedido 31 el detalle se oculta en el servidor", async () => {
        const { t, a } = await setup();
        await a.mutation(api.stores.publish, {});
        const s = (await a.query(api.stores.getMine, {}))!;
        await fill(t, s.slug, s.publishedMenu!.products[0], 31);
        const rows = await a.query(api.orders.listMine, {});
        expect(rows).toHaveLength(31);
        const locked = rows.filter((r) => r.locked);
        expect(locked).toHaveLength(1);
        expect(locked[0].monthSeq).toBe(31);
        expect("customerName" in locked[0]).toBe(false); // el servidor nunca manda el detalle
        await expect(a.mutation(api.orders.setStatus, { id: locked[0]._id, status: "confirmado" })).rejects.toThrow(/Activa Pro/);
    });

    test("cancelar un pedido devuelve su cupo del mes", async () => {
        const { t, a } = await setup();
        await a.mutation(api.stores.publish, {});
        const s = (await a.query(api.stores.getMine, {}))!;
        const product = s.publishedMenu!.products[0];
        await fill(t, s.slug, product, 30); // el cupo gratis queda lleno
        const [primero] = (await a.query(api.orders.listMine, {})).filter((r) => r.monthSeq === 1);
        await a.mutation(api.orders.setStatus, { id: primero._id, status: "cancelado" });
        await fill(t, s.slug, product, 1); // entra dentro del cupo devuelto
        const rows = await a.query(api.orders.listMine, {});
        expect(rows.filter((r) => r.locked)).toHaveLength(0);
        await fill(t, s.slug, product, 1); // ahora sí se pasa del límite
        expect((await a.query(api.orders.listMine, {})).filter((r) => r.locked)).toHaveLength(1);
        // Un pedido ya confirmado (en curso) no devuelve el cupo al cancelarse.
        const [segundo] = (await a.query(api.orders.listMine, {})).filter((r) => r.monthSeq === 2);
        await a.mutation(api.orders.setStatus, { id: segundo._id, status: "confirmado" });
        await a.mutation(api.orders.setStatus, { id: segundo._id, status: "cancelado" });
        await fill(t, s.slug, product, 1);
        expect((await a.query(api.orders.listMine, {})).filter((r) => r.locked)).toHaveLength(2);
    });

    test("completar el perfil sube el límite a 40, una sola vez y sin retirarse", async () => {
        const { t, a } = await setup();
        let s = (await a.query(api.stores.getMine, {}))!;
        const img = { key: `${s._id}/0123456789`, widths: [480, 720, 1080], lqip: "data:image/webp;base64,AAAA", w: 1080, h: 1350 };
        const menu = structuredClone(s.draftMenu);
        const base = menu.products[0];
        menu.products = [1, 2, 3].map((i) => ({ ...base, id: `p${i}`, name: `Producto ${i}`, image: img }));
        await a.mutation(api.stores.saveDraft, { menu });
        await a.mutation(api.stores.publish, {});
        s = (await a.query(api.stores.getMine, {}))!;
        expect(s.bonusUnlocked).toBeFalsy(); // falta la categoría
        await a.mutation(api.stores.updateProfile, { name: "Local de A", category: "Hamburguesas" });
        s = (await a.query(api.stores.getMine, {}))!;
        expect(s.bonusUnlocked).toBe(true);

        await fill(t, s.slug, s.publishedMenu!.products[0], 35);
        const rows = await a.query(api.orders.listMine, {});
        expect(rows.filter((r) => r.locked)).toHaveLength(0); // 35 ≤ 40

        // El premio no se retira aunque luego se quite una foto.
        const again = structuredClone(s.draftMenu);
        again.products = again.products.slice(0, 1);
        await a.mutation(api.stores.saveDraft, { menu: again });
        await a.mutation(api.stores.publish, {});
        expect((await a.query(api.stores.getMine, {}))!.bonusUnlocked).toBe(true);
    });
});
