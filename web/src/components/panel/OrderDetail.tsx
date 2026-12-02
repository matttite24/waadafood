import { Alert, Button, Drawer, buttonVariants, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Section, SheetHead, StatusBadge } from "./kit";
import { IconBloqueado, IconBorrar, IconCopiar, IconDinero, IconDomicilio, IconListo, IconLocal, IconUbicacion } from "@/components/icons";
import { errorText } from "./PublishBar";
import { NEXT_ACTION, STATUS_LABEL, money, ticketText, timeOf, type OpenOrder, type OrderRow } from "@/lib/orders";

function MapPreview({ lat, lng }: { lat: number; lng: number }) {
    const d = 0.003;
    const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d / 1.5},${lng + d},${lat + d / 1.5}&layer=mapnik&marker=${lat},${lng}`;
    return <iframe title="Mapa" src={src} className="h-72 w-full rounded-xl border" loading="lazy" referrerPolicy="no-referrer" />;
}

export default function OrderDetail({ order: orderProp, onClose }: { order: OrderRow | null; onClose: () => void }) {
    // Al cerrar se conserva el último pedido hasta que la hoja termina de bajar (si no, se vacía y «da un salto»).
    const [last, setLast] = useState(orderProp);
    useEffect(() => { if (orderProp) setLast(orderProp); }, [orderProp]);
    const order = orderProp ?? last;
    const setStatus = useMutation(api.orders.setStatus);
    const [confirmCancel, setConfirmCancel] = useState(false);
    const o = order && !order.locked ? (order as OpenOrder) : null;

    // Cancelar pide un segundo toque (evita cancelar por accidente con las manos ocupadas).
    useEffect(() => { setConfirmCancel(false); }, [order?._id]);
    useEffect(() => { if (!confirmCancel) return; const t = setTimeout(() => setConfirmCancel(false), 4000); return () => clearTimeout(t); }, [confirmCancel]);

    async function change(status: OrderRow["status"]) {
        if (!order) return;
        try {
            await setStatus({ id: order._id, status });
            if (status === "cancelado") toast.success(`Pedido #${order.code} cancelado`);
            if (status === "cancelado" || status === "entregado") onClose();
        } catch (e) {
            toast.danger(errorText(e, "No se pudo cambiar el estado"));
        }
    }

    async function copy() {
        if (!o) return;
        await navigator.clipboard.writeText(ticketText(o));
        toast.success("Pedido copiado");
    }

    const next = order ? NEXT_ACTION[order.status] : undefined;
    const canCancel = order && !order.locked && (order.status === "enviado" || order.status === "confirmado");

    return (
        <Drawer.Backdrop isOpen={!!orderProp} onOpenChange={(v) => !v && onClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead
                    title={`Pedido #${order?.code ?? ""}`}
                    subtitle={order && <span className="inline-flex items-center gap-2">{timeOf(order.createdAt)} <StatusBadge status={order.status} label={STATUS_LABEL[order.status]} /></span>}
                />
                <Drawer.Body className="flex flex-col gap-4 text-base text-foreground">
                    {order?.locked && (
                        <Section variant="secondary" className="flex-row items-start gap-3">
                            <IconBloqueado className="mt-0.5 size-5 shrink-0" />
                            <p className="text-sm">Este pedido pasó el límite mensual del plan gratuito. Tu cliente sí lo envió por WhatsApp. <b>Activa Pro para verlo aquí.</b></p>
                        </Section>
                    )}
                    {o && (
                        <>
                            {o.mismatch && (
                                <Alert status="warning">
                                    <Alert.Indicator />
                                    <Alert.Content>
                                        <Alert.Description>El cliente vio {money(o.clientTotal)} pero el total correcto es <b>{money(o.total)}</b> (el menú cambió mientras pedía). Confírmalo por WhatsApp.</Alert.Description>
                                    </Alert.Content>
                                </Alert>
                            )}

                            <Section variant="secondary" title="Detalle" action={<Button size="sm" variant="outline" onPress={copy}><IconCopiar />Copiar</Button>}>
                                {o.items.map((it, i) => (
                                    <div key={i}>
                                        <p className="text-lg font-semibold">{it.name}{it.variantLabel ? ` · ${it.variantLabel}` : ""}</p>
                                        <ul className="mt-1 space-y-0.5 text-base text-muted">
                                            {it.options.map((x, j) => <li key={j}>• {x.prefix ? `${x.prefix} ` : ""}{x.label}{x.price > 0 ? ` (+${money(x.price)})` : ""}</li>)}
                                        </ul>
                                    </div>
                                ))}
                                <div className="mt-3 flex items-baseline justify-between border-t pt-3">
                                    <span className="text-muted">Total</span>
                                    <span className="text-2xl font-bold tabular-nums">{money(o.total)}</span>
                                </div>
                            </Section>

                            <Section variant="secondary">
                                <p className="mb-3 text-lg font-semibold">{o.customerName}</p>
                                <ul className="space-y-2.5 text-base">
                                    <li className="flex items-center gap-3">{o.mode === "domicilio" ? <IconDomicilio className="size-5 text-muted" /> : <IconLocal className="size-5 text-muted" />}{o.mode === "domicilio" ? "A domicilio" : "Retiro en el local"}</li>
                                    <li className="flex items-center gap-3"><IconDinero className="size-5 text-muted" />{o.payment === "efectivo" ? "Efectivo" : "Transferencia"}{o.payment === "efectivo" && o.cashAmount ? ` · paga con ${money(o.cashAmount)}` : ""}</li>
                                    {o.reference && <li className="flex items-start gap-3"><IconUbicacion className="mt-0.5 size-5 shrink-0 text-muted" />{o.reference}</li>}
                                </ul>
                                {o.src && <p className="mt-3 text-sm text-muted">Origen: {o.src}</p>}
                            </Section>

                            {o.lat !== undefined && o.lng !== undefined && (
                                <Section variant="secondary" title="Ubicación" icon={<IconUbicacion />}>
                                    <MapPreview lat={o.lat} lng={o.lng} />
                                    <a href={`https://maps.google.com/?q=${o.lat},${o.lng}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "mt-3 w-full" })}>Abrir en Maps</a>
                                    {o.accuracy !== undefined && <p className="mt-2 text-center text-sm text-muted">Precisión del GPS: ±{Math.round(o.accuracy)} m</p>}
                                </Section>
                            )}
                        </>
                    )}
                </Drawer.Body>
                {o && (
                    <Drawer.Footer className="flex-row">
                        {canCancel && (
                            <Button size="lg" variant="danger-soft" onPress={() => (confirmCancel ? change("cancelado") : setConfirmCancel(true))}>
                                <IconBorrar />{confirmCancel ? "¿Seguro?" : "Cancelar"}
                            </Button>
                        )}
                        {next && <Button size="lg" className="flex-1" onPress={() => change(next.status)}><IconListo />{next.label}</Button>}
                    </Drawer.Footer>
                )}
            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
    );
}
