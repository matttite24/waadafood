import { Button, Chip, toast } from "@heroui/react";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { IconOk, IconAviso } from "@/components/icons";
import type { Store } from "./PanelLayout";

const strip = (m: unknown) => JSON.stringify(m, (k, v) => (k === "version" ? undefined : v));

/** ¿El borrador difiere de lo publicado? (se ignora el número de versión) */
export const hasUnpublished = (store: Store) => !store.publishedMenu || strip(store.draftMenu) !== strip(store.publishedMenu);

export const errorText = (e: unknown, fallback: string) =>
    e instanceof Error ? e.message.replace(/^.*Uncaught Error: /s, "").split("\n")[0] : fallback;

/** Estado del borrador: «Todo publicado» o «Sin publicar». Se ve en el encabezado de Menú. */
export function PublishStatus({ store }: { store: Store }) {
    return hasUnpublished(store)
        ? <Chip color="warning" variant="soft"><IconAviso weight="fill" className="size-4" />Cambios sin publicar</Chip>
        : <Chip color="success" variant="soft"><IconOk weight="bold" className="size-4" />Todo publicado</Chip>;
}

/**
 * Botón flotante de publicar, el mismo en Menú y Cuenta. Solo aparece cuando hay cambios sin publicar,
 * encima de la barra de navegación.
 */
export default function PublishBar({ store }: { store: Store }) {
    const publish = useMutation(api.stores.publish);
    const [busy, setBusy] = useState(false);
    if (!hasUnpublished(store)) return null;

    async function onPublish() {
        setBusy(true);
        try {
            await publish({});
            toast.success("Publicado. Tus clientes lo verán en unos minutos.");
        } catch (e) {
            toast.danger(errorText(e, "No se pudo publicar"));
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            {/* Reserva el espacio del botón flotante solo mientras está visible, para que no tape el final de la pantalla. */}
            <div aria-hidden className="h-16" />
            <div className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4" style={{ bottom: "calc(env(safe-area-inset-bottom) + 104px)" }}>
                <Button size="lg" className="pointer-events-auto w-full max-w-sm shadow-overlay" isDisabled={busy} onPress={onPublish}>
                    {busy ? "Publicando…" : "Publicar cambios"}
                </Button>
            </div>
        </>
    );
}
