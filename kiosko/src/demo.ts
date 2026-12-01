import type { Menu } from "../../shared/types";

/**
 * Local de demostración de waadafood.com/demo: vive en el código (no en Convex) y nunca envía nada.
 * Sirve para que un dueño pruebe el flujo de compra como lo haría su cliente.
 */
export const DEMO_MENU: Menu = {
    version: 1,
    store: {
        slug: "demo",
        name: "Tu restaurante",
        phone: "593999999999",
        currency: "$",
        color: "#FF9300",
        delivery: { enabled: true, pickup: true, fee: 1 },
        payments: ["efectivo", "transferencia"],
    },
    products: [
        {
            id: "hamburguesa",
            name: "Hamburguesa doble",
            tag: "La favorita",
            desc: "Doble carne, queso y la salsa de la casa.",
            color: "#FF9300",
            variants: [
                { id: "simple", label: "Simple", note: "Una carne", price: 5 },
                { id: "doble", label: "Doble", note: "Dos carnes", price: 7 },
            ],
            groups: [{
                id: "extras", title: "¿Quieres agregar algo?", type: "many",
                options: [{ id: "papas", label: "Papas fritas", price: 2.5 }, { id: "bebida", label: "Limonada", price: 1.5 }, { id: "queso", label: "Queso extra", price: 0.75 }],
            }],
            upsell: false,
            available: true,
        },
        {
            id: "papas",
            name: "Papas fritas",
            desc: "Crocantes, con sal y salsa.",
            color: "#FF9300",
            variants: [{ id: "unico", label: "Porción grande", price: 2.5 }],
            groups: [],
            upsell: false,
            available: true,
        },
        {
            id: "limonada",
            name: "Limonada",
            desc: "Natural, con hielo.",
            color: "#FF9300",
            variants: [{ id: "unico", label: "Vaso grande", price: 1.5 }],
            groups: [],
            upsell: false,
            available: true,
        },
    ],
    upsells: [],
};
