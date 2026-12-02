import { Card, Chip, ProgressBar } from "@heroui/react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Empty, Section, Spinner } from "@/components/panel/kit";
import { IconBloqueado, IconReportes } from "@/components/icons";

const money = (n: number) => `$${n.toFixed(2)}`;
const DOW = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function monthLabel(key: string) {
    const [y, m] = key.split("-").map(Number);
    return `${MONTHS[m - 1]} ${y}`;
}

const pedidos = (n: number) => `${n} ${n === 1 ? "pedido" : "pedidos"}`;

/** Una cifra destacada con su nombre y, si ayuda, una línea de contexto. */
function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
    return (
        <Card>
            <Card.Header className="gap-0.5">
                <Card.Description>{label}</Card.Description>
                <Card.Title className="text-2xl tabular-nums">{value}</Card.Title>
                {sub && <Card.Description>{sub}</Card.Description>}
            </Card.Header>
        </Card>
    );
}

/** Lista con una barra por fila, todas medidas contra la mayor. */
function Bars({ title, rows }: { title: string; rows: { key: string; label: string; value: number; text: string; sub?: string }[] }) {
    if (rows.length === 0) return null;
    const max = Math.max(...rows.map((r) => r.value), 1);
    return (
        <Section title={title}>
            <ul className="flex flex-col gap-3">
                {rows.map((r) => (
                    <li key={r.key} className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="truncate font-medium">{r.label}{r.sub && <span className="ml-2 font-normal text-muted">{r.sub}</span>}</span>
                            <span className="shrink-0 tabular-nums">{r.text}</span>
                        </div>
                        <ProgressBar aria-label={`${r.label}: ${r.text}`} value={(r.value / max) * 100}>
                            <ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track>
                        </ProgressBar>
                    </li>
                ))}
            </ul>
        </Section>
    );
}

export default function Reportes() {
    const data = useQuery(api.stats.summary);
    if (data === undefined) return <Spinner />;
    if (data === null) return null;

    const { month } = data;

    return (
        <div className="flex flex-col gap-4">
            <Chip size="sm" variant="soft" className="self-start capitalize">{monthLabel(month.key)}</Chip>

            {month.orders === 0 && !data.pro ? (
                <Empty icon={<IconReportes />} title="Sin datos todavía" text="Cuando lleguen pedidos, aquí verás tus ventas del mes." />
            ) : (
                <div className="grid grid-cols-2 gap-3">
                    <Stat label="Pedidos del mes" value={String(month.orders)} />
                    <Stat label="Ventas del mes" value={money(month.revenue)} />
                    <div className="col-span-2">
                        <Stat label="Ticket promedio" value={money(month.avgTicket)} sub="Lo que gasta en promedio cada cliente" />
                    </div>
                </div>
            )}

            {!data.pro && (
                <Card variant="secondary">
                    <Card.Header className="items-center gap-1 text-center">
                        <IconBloqueado className="size-6 text-muted" />
                        <Card.Title>Reportes completos con Pro</Card.Title>
                        <Card.Description>Hoy, últimos 7 días, productos más pedidos, domicilio vs retiro y pedidos por QR.</Card.Description>
                    </Card.Header>
                </Card>
            )}

            {data.pro && (
                <>
                    <div className="grid grid-cols-2 gap-3">
                        <Stat label="Hoy" value={money(data.today.revenue)} sub={pedidos(data.today.orders)} />
                        <Stat label="Últimos 7 días" value={money(data.week.revenue)} sub={pedidos(data.week.orders)} />
                    </div>

                    <Bars
                        title="Ventas de los últimos 7 días"
                        rows={data.last7.map((d) => ({
                            key: d.day,
                            label: d.day === data.today.day ? "Hoy" : DOW[new Date(`${d.day}T12:00:00Z`).getUTCDay()],
                            sub: pedidos(d.orders),
                            value: d.revenue,
                            text: money(d.revenue),
                        }))}
                    />

                    <Section title="Domicilio y retiro">
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between text-sm">
                                <span className="font-medium">A domicilio <span className="tabular-nums">{data.deliveryPct}%</span></span>
                                <span className="text-muted">Retiro <span className="tabular-nums">{month.orders > 0 ? 100 - data.deliveryPct : 0}%</span></span>
                            </div>
                            <ProgressBar aria-label={`A domicilio ${data.deliveryPct}%`} value={data.deliveryPct}>
                                <ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track>
                            </ProgressBar>
                        </div>
                    </Section>

                    <Bars title="Lo más pedido del mes" rows={data.products.map((p) => ({ key: p.name, label: p.name, value: p.orders, text: pedidos(p.orders) }))} />
                    <Bars title="Pedidos por QR o enlace" rows={data.sources.map((s) => ({ key: s.src, label: s.src, value: s.orders, text: pedidos(s.orders) }))} />
                </>
            )}
        </div>
    );
}
