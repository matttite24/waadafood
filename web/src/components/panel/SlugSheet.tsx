import { Alert, Button, Drawer, InputGroup, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Field } from "@/components/panel/fields";
import { SheetHead } from "./kit";
import { errorText } from "./PublishBar";
import { RESERVED_SLUGS, SLUG_RE } from "../../../../shared/limits";

const HOST = "waadafood.com/";

/** Deja solo minúsculas, números y guiones (los espacios pasan a guion). */
const clean = (s: string) => s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 40);

/** Cambia el enlace de la página de pedidos. Es una acción deliberada: se escribe el enlace nuevo y se confirma con el botón. */
export default function SlugSheet({ open, current, onClose }: { open: boolean; current: string; onClose: () => void }) {
    const change = useMutation(api.stores.updateSlug);
    const [text, setText] = useState(current);
    const [busy, setBusy] = useState(false);
    useEffect(() => { if (open) setText(current); }, [open, current]);

    const err =
        text === current ? null
        : !SLUG_RE.test(text) ? "Usa de 2 a 40 letras minúsculas, números o guiones."
        : text.startsWith("-") || text.endsWith("-") ? "No puede empezar ni terminar con guion."
        : (RESERVED_SLUGS as readonly string[]).includes(text) ? "Ese enlace está reservado. Elige otro."
        : null;
    const changed = text !== current && !err;

    async function save() {
        if (!changed) return;
        setBusy(true);
        try {
            await change({ slug: text });
            toast.success("Listo. Tu página ya está en el enlace nuevo.");
            onClose();
        } catch (e) {
            toast.danger(errorText(e, "No se pudo cambiar el enlace"));
        } finally {
            setBusy(false);
        }
    }

    return (
        <Drawer.Backdrop isOpen={open} onOpenChange={(o) => !o && onClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead title="Cambiar enlace" subtitle={`Hoy: ${HOST}${current}`} />
                <Drawer.Body className="flex flex-col gap-4 text-base text-foreground">
                    <Field label="Nuevo enlace" error={err} hint="Solo minúsculas, números y guiones. Ej.: brasa-y-pan">
                        <InputGroup>
                            <InputGroup.Prefix>{HOST}</InputGroup.Prefix>
                            <InputGroup.Input autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40}
                                value={text} onChange={(e) => setText(clean(e.target.value))} />
                        </InputGroup>
                    </Field>
                    <Alert status="warning">
                        <Alert.Indicator />
                        <Alert.Content>
                            <Alert.Title>El enlace anterior dejará de funcionar</Alert.Title>
                            <Alert.Description>Si ya compartiste tu enlace o imprimiste tu QR, tendrás que compartirlo e imprimirlo de nuevo con el enlace nuevo.</Alert.Description>
                        </Alert.Content>
                    </Alert>
                </Drawer.Body>
                <Drawer.Footer className="flex-col items-stretch">
                    <Button size="lg" className="w-full" isDisabled={busy || !changed} onPress={save}>{busy ? "Guardando…" : "Cambiar enlace"}</Button>
                </Drawer.Footer>
            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
    );
}
