import { Alert, Button, Drawer, Input, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Field } from "@/components/panel/fields";
import { SheetHead } from "./kit";
import { errorText } from "./PublishBar";
import { formatWhatsApp, normalizeWhatsApp } from "../../../../shared/phone";

/** Cambia el WhatsApp que recibe los pedidos. Se aplica de inmediato, sin tener que publicar. */
export default function WhatsAppSheet({ open, current, onClose }: { open: boolean; current: string; onClose: () => void }) {
    const change = useMutation(api.stores.updateWhatsApp);
    const [text, setText] = useState("");
    const [busy, setBusy] = useState(false);
    useEffect(() => { if (open) setText(""); }, [open]);

    const normalized = normalizeWhatsApp(text);
    const err = text.length > 4 && !normalized ? "Revisa el número. Ejemplo: 0988200451" : normalized === current ? "Es el mismo número que ya tienes." : null;

    async function save() {
        if (!normalized || err) return;
        setBusy(true);
        try {
            await change({ waNumber: normalized });
            toast.success("Listo. Los pedidos nuevos llegarán a ese número.");
            onClose();
        } catch (e) {
            toast.danger(errorText(e, "No se pudo cambiar el número"));
        } finally {
            setBusy(false);
        }
    }

    return (
        <Drawer.Backdrop isOpen={open} onOpenChange={(o) => !o && onClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead title="Cambiar WhatsApp" subtitle={`Hoy: ${formatWhatsApp(current)}`} />
                <Drawer.Body className="flex flex-col gap-4 text-base text-foreground">
                    <Field label="Nuevo número de WhatsApp" error={err} hint="Aquí te llegarán los pedidos. Escríbelo como lo usas, ej.: 0988200451">
                        <Input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} />
                    </Field>
                    <Alert status="warning"><Alert.Indicator /><Alert.Content><Alert.Description>Revísalo bien: desde que guardes, los pedidos nuevos van a ese número. Los que ya enviaron tus clientes no cambian.</Alert.Description></Alert.Content></Alert>
                </Drawer.Body>
                <Drawer.Footer className="flex-col items-stretch">
                    <Button size="lg" className="w-full" isDisabled={busy || !normalized || !!err} onPress={save}>{busy ? "Guardando…" : "Cambiar número"}</Button>
                </Drawer.Footer>
            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
    );
}
