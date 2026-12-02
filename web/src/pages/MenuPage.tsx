import { Alert, Button, Card, Chip, toast } from "@heroui/react";
import { Button as PressArea } from "react-aria-components";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useStore } from "@/components/panel/PanelLayout";
import LimitSheet from "@/components/panel/LimitSheet";
import PreviewSheet from "@/components/panel/PreviewSheet";
import PublishBar, { PublishStatus, errorText } from "@/components/panel/PublishBar";
import ProductSheet, { newProduct, type Product } from "@/components/panel/ProductSheet";
import { IconAgregar, IconEditar, IconVista } from "@/components/icons";

import { LIMITS } from "../../../shared/limits";

const MAX_PRODUCTS = LIMITS.products.max;
const LIMIT_SEEN = "waada-limit-explained";
const KIOSKO_URL = import.meta.env.VITE_KIOSKO_URL;
const money = (n: number) => `$${n.toFixed(2)}`;

export default function MenuPage() {
    const store = useStore();
    const saveDraft = useMutation(api.stores.saveDraft);
    const menu = store.draftMenu;
    const [editing, setEditing] = useState<{ product: Product; isNew: boolean } | null>(null);
    const [previewing, setPreviewing] = useState(false);
    const [explaining, setExplaining] = useState(false);

    async function save(products: Product[], okMsg?: string) {
        try {
            await saveDraft({ menu: { ...menu, products } });
            if (okMsg) toast.success(okMsg);
            return true;
        } catch (e) {
            toast.danger(errorText(e, "No se pudo guardar"));
            return false;
        }
    }

    async function onSave(p: Product) {
        const exists = menu.products.some((x) => x.id === p.id);
        const products = exists ? menu.products.map((x) => (x.id === p.id ? p : x)) : [...menu.products, p];
        if (await save(products, exists ? "Cambios guardados" : "Producto agregado")) {
            setEditing(null);
            // La primera vez que llena los 5, se le explica por qué ese es el máximo.
            if (!exists && products.length >= MAX_PRODUCTS) {
                let seen = false;
                try { seen = localStorage.getItem(LIMIT_SEEN) === "1"; localStorage.setItem(LIMIT_SEEN, "1"); } catch { /* sin almacenamiento */ }
                if (!seen) setExplaining(true);
            }
        }
    }

    async function onDelete(id: string) {
        if (await save(menu.products.filter((x) => x.id !== id), "Producto eliminado")) setEditing(null);
    }

    return (
        <>
            <div className="mb-1 flex items-center justify-between gap-3">
                <PublishStatus store={store} />
                <Button size="sm" variant="outline" onPress={() => setPreviewing(true)}><IconVista />Vista previa</Button>
            </div>
            <p className="mb-4 mt-2 text-sm text-muted">{menu.products.length} de {MAX_PRODUCTS} productos · toca uno para editarlo</p>

            <ul className="flex flex-col gap-3">
                {menu.products.map((p) => (
                    <li key={p.id}>
                        <Card className="flex-row items-stretch overflow-hidden transition-transform has-[[data-pressed]]:scale-[0.98] motion-reduce:transition-none">
                            <div className="size-24 shrink-0 overflow-hidden rounded-2xl" style={{ background: menu.store.color }}>
                                {p.image && <img alt="" className="size-full object-cover" loading="lazy" src={`${KIOSKO_URL}/i/${p.image.key}-480.webp`} />}
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <Card.Header className="gap-1">
                                    <Card.Title className="pe-10">{p.name}</Card.Title>
                                    {p.desc && <Card.Description className="line-clamp-2">{p.desc}</Card.Description>}
                                    <IconEditar aria-hidden className="absolute end-4 top-4 text-muted" />
                                </Card.Header>
                                <Card.Footer className="mt-auto items-center justify-between">
                                    <span className="font-semibold">{p.variants.length > 1 ? "Desde " : ""}{money(Math.min(...p.variants.map((v) => v.price)))}</span>
                                    <Chip color={p.available ? "success" : "danger"} size="sm" variant="soft">{p.available ? "Disponible" : "Agotado"}</Chip>
                                </Card.Footer>
                            </div>
                            <PressArea aria-label={`Editar ${p.name}`} className="no-highlight absolute inset-0 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus" onPress={() => setEditing({ product: p, isNew: false })} />
                        </Card>
                    </li>
                ))}
            </ul>

            {menu.products.length < MAX_PRODUCTS ? (
                <Button variant="outline" className="mt-3 w-full" onPress={() => setEditing({ product: newProduct(), isNew: true })}><IconAgregar />Agregar producto</Button>
            ) : (
                <Alert status="accent" className="mt-3">
                    <Alert.Indicator />
                    <Alert.Content>
                        <Alert.Title>Llegaste al máximo de {MAX_PRODUCTS} productos</Alert.Title>
                        <Alert.Description>Una carta corta y enfocada vende más.</Alert.Description>
                        <Button className="mt-2" size="sm" variant="secondary" onPress={() => setExplaining(true)}>¿Por qué {MAX_PRODUCTS}?</Button>
                    </Alert.Content>
                </Alert>
            )}

            <PublishBar store={store} />

            <LimitSheet open={explaining} onClose={() => setExplaining(false)} />
            <PreviewSheet open={previewing} store={store} onClose={() => setPreviewing(false)} />
            <ProductSheet
                product={editing?.product ?? null}
                isNew={editing?.isNew ?? false}
                total={menu.products.length}
                onClose={() => setEditing(null)}
                onSave={onSave}
                onDelete={onDelete}
            />
        </>
    );
}
