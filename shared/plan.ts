import { LIMITS } from "./limits";

/** Pasos del perfil completo. Cumplirlos todos (una sola vez) regala `LIMITS.freeBonusOrders` pedidos gratis al mes. */
export interface ProfileStep { id: "photos" | "delivery" | "category"; label: string; done: boolean }

/** Forma mínima del comercio que necesita la regla (la usan el servidor y el panel). */
export interface PlanStore {
    category?: string;
    bonusUnlocked?: boolean;
    publishedMenu?: {
        store: { delivery: { enabled: boolean; pickup: boolean }; payments: readonly string[] };
        products: readonly { image?: unknown }[];
    };
}

/** Se mide sobre lo PUBLICADO, que es lo que ven los clientes. */
export function profileSteps(s: PlanStore): ProfileStep[] {
    const m = s.publishedMenu;
    const withPhoto = m ? m.products.filter((p) => p.image).length : 0;
    return [
        { id: "photos", label: `Publica 3 productos con foto (${Math.min(withPhoto, 3)} de 3)`, done: withPhoto >= 3 },
        { id: "delivery", label: "Elige cómo entregas y cómo cobras", done: !!m && (m.store.delivery.enabled || m.store.delivery.pickup) && m.store.payments.length > 0 },
        { id: "category", label: "Cuenta qué vendes (categoría del local)", done: !!s.category?.trim() },
    ];
}

export const profileComplete = (s: PlanStore) => profileSteps(s).every((x) => x.done);

/** Pedidos gratis al mes de este comercio. El premio se gana una vez y no se retira. */
export const freeLimit = (s: Pick<PlanStore, "bonusUnlocked">) => LIMITS.freeOrdersPerMonth + (s.bonusUnlocked ? LIMITS.freeBonusOrders : 0);
