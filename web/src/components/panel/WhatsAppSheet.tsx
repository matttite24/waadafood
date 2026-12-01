import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { Drawer, DrawerContent, DrawerFooter } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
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
            toast.error(errorText(e, "No se pudo cambiar el número"));
        } finally {
            setBusy(false);
        }
    }

    return (
        <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
            <DrawerContent>
                <SheetHead title="Cambiar WhatsApp" subtitle={`Hoy: ${formatWhatsApp(current)}`} />
                <div className="flex flex-col gap-4 px-4 pb-4">
                    <Field label="Nuevo número de WhatsApp" error={err} hint="Aquí te llegarán los pedidos. Escríbelo como lo usas, ej.: 0988200451">
                        <Input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} />
                    </Field>
                    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Revísalo bien: desde que guardes, los pedidos nuevos van a ese número. Los que ya enviaron tus clientes no cambian.</p>
                </div>
                <DrawerFooter className="border-t bg-background">
                    <Button size="lg" disabled={busy || !normalized || !!err} onClick={save}>{busy ? "Guardando…" : "Cambiar número"}</Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
