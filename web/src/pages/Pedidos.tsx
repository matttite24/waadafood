import { Button as PressArea } from "react-aria-components";
import { Alert, Button, Card, Chip, CloseButton, Switch, Tabs, buttonVariants, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useStore } from "@/components/panel/PanelLayout";
import OrderDetail from "@/components/panel/OrderDetail";
import { Empty, Spinner, StatusBadge } from "@/components/panel/kit";
import { errorText } from "@/components/panel/PublishBar";
import { IconBloqueado, IconDinero, IconDomicilio, IconLocal, IconPedidos, IconAviso } from "@/components/icons";
import { usePush } from "@/lib/push";
import { Link } from "react-router-dom";
import { NEXT_ACTION, STATUS_LABEL, ago, itemSummary, money, timeOf, type OrderRow } from "@/lib/orders";

type Filter = "nuevos" | "curso" | "hechos";
const FILTERS: { id: Filter; label: string; match: (s: OrderRow["status"]) => boolean }[] = [
    { id: "nuevos", label: "Nuevos", match: (s) => s === "enviado" },
    { id: "curso", label: "En curso", match: (s) => s === "confirmado" },
    { id: "hechos", label: "Hechos", match: (s) => s === "entregado" || s === "cancelado" },
];

function OrderCard({ o, now, onOpen, onAdvance }: { o: OrderRow; now: number; onOpen: () => void; onAdvance: () => void }) {
    const fresh = o.status === "enviado";
    const next = NEXT_ACTION[o.status];
    return (
        <li className="enter">
            <Card className="gap-0 overflow-hidden p-0 transition-transform has-[[data-pressed]]:scale-[0.98] motion-reduce:transition-none">
                <PressArea onPress={onOpen} className="no-highlight block w-full p-4 text-left outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus">
                    <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2"><span className="text-xl font-bold tracking-tight">#{o.code}</span><StatusBadge status={o.status} label={STATUS_LABEL[o.status]} /></span>
                        <span className="text-sm text-muted">{timeOf(o.createdAt)} · {ago(o.createdAt, now)}</span>
                    </span>
                    {o.locked ? (
                        <span className="mt-2 flex items-center gap-2 text-sm text-muted"><IconBloqueado className="size-4" />Activa Pro para verlo</span>
                    ) : (
                        <>
                            <span className="mt-2 flex items-baseline justify-between gap-3">
                                <span className="truncate text-base font-semibold">{o.customerName}</span>
                                <span className="text-lg font-bold tabular-nums">{money(o.total)}</span>
                            </span>
                            <span className="mt-0.5 block truncate text-sm text-muted">{itemSummary(o)}</span>
                            <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                                <span className="flex items-center gap-1.5">{o.mode === "domicilio" ? <IconDomicilio className="size-4" /> : <IconLocal className="size-4" />}{o.mode === "domicilio" ? "Domicilio" : "Retiro"}</span>
                                <span className="flex items-center gap-1.5"><IconDinero className="size-4" />{o.payment === "efectivo" ? "Efectivo" : "Transferencia"}</span>
                                {o.mismatch && <Chip color="warning" variant="soft"><IconAviso weight="fill" className="size-4" />Revisar total</Chip>}
                            </span>
                        </>
                    )}
                </PressArea>
                {!o.locked && next && (
                    <Card.Footer className="border-t p-2">
                        <Button className="w-full" variant={fresh ? "primary" : "secondary"} onPress={onAdvance}>{next.label}</Button>
                    </Card.Footer>
                )}
            </Card>
        </li>
    );
}

export default function Pedidos() {
    const orders = useQuery(api.orders.listMine);
    const setStatus = useMutation(api.orders.setStatus);
    const setPaused = useMutation(api.stores.setPaused);
    const store = useStore();
    const push = usePush();
    const [hideNudge, setHideNudge] = useState(() => { try { return Number(localStorage.getItem("waada-push-nudge") ?? 0) > Date.now(); } catch { return false; } });
    const paused = store.paused === true;
    const [picked, setPicked] = useState<Filter | null>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);

    if (orders === undefined) return <Spinner />;

    const counts = Object.fromEntries(FILTERS.map((f) => [f.id, orders.filter((o) => f.match(o.status)).length])) as Record<Filter, number>;
    // Si el dueño no eligió una lista, abre la primera que tenga algo por atender.
    const filter: Filter = picked ?? (counts.nuevos > 0 ? "nuevos" : counts.curso > 0 ? "curso" : "nuevos");
    const shown = orders.filter((o) => FILTERS.find((f) => f.id === filter)!.match(o.status));
    const selected = orders.find((o) => o._id === selectedId) ?? null;

    async function advance(o: OrderRow) {
        const next = NEXT_ACTION[o.status];
        if (!next) return;
        try { await setStatus({ id: o._id, status: next.status }); } catch (e) { toast.danger(errorText(e, "No se pudo cambiar el estado")); }
    }

    return (
        <>
            <Card variant={paused ? "secondary" : "default"} className="mb-3">
                <Card.Content>
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="font-semibold">{paused ? "Pedidos en pausa" : "Recibiendo pedidos"}</p>
                            <p className="text-sm text-muted">{paused ? "Tu página dice «Cerrado ahora». Puede tardar 1 minuto." : "Pausa si estás saturado o cerraste."}</p>
                        </div>
                        <Switch aria-label="Recibir pedidos" isSelected={!paused}
                            onChange={async (on) => { try { await setPaused({ paused: !on }); } catch (e) { toast.danger(errorText(e, "No se pudo cambiar")); } }}>
                            <Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content>
                        </Switch>
                    </div>
                </Card.Content>
            </Card>
            {!hideNudge && (push.state === "off" || push.state === "needs-install") && (
                <Alert status="accent" className="mb-3">
                    <Alert.Indicator />
                    <Alert.Content>
                        <Alert.Title>No te pierdas pedidos</Alert.Title>
                        <Alert.Description>{push.state === "off" ? "Activa los avisos y suenan aunque la app esté cerrada." : "Instala la app para recibir avisos."}</Alert.Description>
                        {push.state === "off"
                            ? <Button className="mt-2" size="sm" isDisabled={push.busy} onPress={async () => { const r = await push.enable(); if (r !== "ok") toast.danger("No se pudieron activar. Revisa Cuenta."); }}>Activar</Button>
                            : <Link to="/cuenta" className={buttonVariants({ size: "sm", className: "mt-2" })}>Cómo</Link>}
                    </Alert.Content>
                    <CloseButton aria-label="Ahora no" onPress={() => { try { localStorage.setItem("waada-push-nudge", String(Date.now() + 7 * 86400000)); } catch { /* sin almacenamiento */ } setHideNudge(true); }} />
                </Alert>
            )}

            <Tabs className="mb-4" selectedKey={filter} onSelectionChange={(k) => setPicked(k as Filter)}>
                <Tabs.ListContainer>
                    <Tabs.List aria-label="Lista de pedidos">
                        {FILTERS.map((f) => (
                            <Tabs.Tab key={f.id} id={f.id}>
                                {f.label}{counts[f.id] > 0 && <span className="ml-1.5 tabular-nums">{counts[f.id]}</span>}
                                <Tabs.Indicator />
                            </Tabs.Tab>
                        ))}
                    </Tabs.List>
                </Tabs.ListContainer>
            </Tabs>

            {shown.length === 0 ? (
                <Empty icon={<IconPedidos />} title={orders.length === 0 ? "Aún no hay pedidos" : "Todo al día"}
                    text={orders.length === 0 ? "Comparte tu link o tu QR. Cuando alguien pida, aparecerá aquí al instante." : "No hay pedidos en esta lista."} />
            ) : (
                <ul className="flex flex-col gap-3">
                    {shown.map((o) => <OrderCard key={o._id} o={o} now={now} onOpen={() => setSelectedId(o._id)} onAdvance={() => advance(o)} />)}
                </ul>
            )}

            <OrderDetail order={selected} onClose={() => setSelectedId(null)} />
        </>
    );
}
