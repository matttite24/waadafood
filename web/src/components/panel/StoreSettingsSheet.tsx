import { Button, Drawer, Input, Switch, TimeField } from "@heroui/react";
import { Time } from "@internationalized/date";
import { useEffect, useState } from "react";
import { Field, PriceInput } from "@/components/panel/fields";
import { ColorPicker } from "@/components/panel/color-picker";
import { Section, SheetHead } from "./kit";
import { IconDomicilio, IconLocal, IconDinero } from "@/components/icons";
import type { Store } from "./PanelLayout";

export type StoreSettings = Store["draftMenu"]["store"];
type Payment = StoreSettings["payments"][number];

export interface ProfileForm {
    name: string;
    category: string;
    settings: StoreSettings;
}

const CATEGORIES = ["Hamburguesas", "Pizzas", "Pollo", "Comida típica", "Mariscos", "Parrilla", "Postres", "Café", "Bebidas", "Desayunos"];

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
type Hours = NonNullable<StoreSettings["hours"]>;
const DEFAULT_HOURS: Hours = Array.from({ length: 7 }, () => ({ open: "09:00", close: "21:00" }));

/** Hora en formato 24 h («09:00») con el TimeField de HeroUI. */
function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    const [h, m] = value.split(":").map(Number);
    return (
        <TimeField aria-label={label} hourCycle={24} value={new Time(h, m)} className="flex-1"
            onChange={(t) => t && onChange(`${String(t.hour).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`)}>
            <TimeField.Group><TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input></TimeField.Group>
        </TimeField>
    );
}

function Row({ icon, label, hint, children }: { icon: React.ReactNode; label: string; hint?: string; children: React.ReactNode }) {
    return (
        <label className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-3 [&_svg]:size-5 [&_svg]:text-muted">
                {icon}
                <span>
                    <span className="block text-base font-medium">{label}</span>
                    {hint && <span className="block text-sm text-muted">{hint}</span>}
                </span>
            </span>
            {children}
        </label>
    );
}

/** Datos del local: nombre, categoría, color, entrega, horario y pagos. El WhatsApp se cambia desde Cuenta y el enlace no se cambia. */
export default function StoreSettingsSheet({
    open, store, onClose, onSave,
}: {
    open: boolean;
    store: Store;
    onClose: () => void;
    onSave: (f: ProfileForm) => Promise<void>;
}) {
    const initial: ProfileForm = { name: store.name, category: store.category ?? "", settings: store.draftMenu.store };
    const [f, setF] = useState<ProfileForm>(initial);
    const [busy, setBusy] = useState(false);
    useEffect(() => { if (open) setF({ name: store.name, category: store.category ?? "", settings: store.draftMenu.store }); }, [open, store]);

    const s = f.settings;
    const setS = (patch: Partial<StoreSettings>) => setF({ ...f, settings: { ...s, ...patch } });
    const setDelivery = (patch: Partial<StoreSettings["delivery"]>) => setS({ delivery: { ...s.delivery, ...patch } });
    const togglePayment = (id: Payment) => setS({ payments: s.payments.includes(id) ? s.payments.filter((p) => p !== id) : [...s.payments, id] });

    const nameErr = f.name.trim().length < 2 ? "Escribe el nombre de tu local." : null;
    const noMode = !s.delivery.enabled && !s.delivery.pickup;
    const noPayment = s.payments.length === 0;
    const badHours = !!s.hours && s.hours.some((d) => d && d.open === d.close);
    const problem = nameErr ?? (badHours ? "Revisa el horario: abrir y cerrar no pueden ser la misma hora." : noMode ? "Activa al menos una forma de entrega." : noPayment ? "Activa al menos una forma de pago." : null);
    const dirty = JSON.stringify(f) !== JSON.stringify(initial);

    return (
        <Drawer.Backdrop isOpen={open} onOpenChange={(o) => !o && onClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead title="Datos del local" />
                <Drawer.Body className="flex flex-col gap-4 text-base text-foreground">
                    <Section variant="secondary" title="Tu local">
                        <div className="flex flex-col gap-4">
                            <Field label="Nombre" error={nameErr && f.name.length > 0 ? nameErr : null}>
                                <Input maxLength={60} autoComplete="off" autoCapitalize="words" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                            </Field>
                            <Field label="Categoría" optional>
                                <Input list="categorias" maxLength={40} autoComplete="off" autoCapitalize="sentences" placeholder="Ej.: Hamburguesas" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} />
                            </Field>
                            <datalist id="categorias">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
                            <div className="flex flex-col gap-2">
                                <span className="text-sm font-medium">Color de tu marca</span>
                                <ColorPicker label="Color de tu marca" value={s.color} onChange={(hex) => setS({ color: hex })} />
                                <span className="text-sm text-muted">Se usa en los botones y pantallas de tu página de pedidos.</span>
                            </div>
                        </div>
                    </Section>

                    <Section variant="secondary" title="Cómo entregas">
                        <div className="flex flex-col gap-5">
                            <Row icon={<IconDomicilio />} label="A domicilio"><Switch isSelected={s.delivery.enabled} onChange={(c) => setDelivery({ enabled: c })}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch></Row>
                            <Row icon={<IconLocal />} label="Retiro en el local"><Switch isSelected={s.delivery.pickup} onChange={(c) => setDelivery({ pickup: c })}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch></Row>
                            {s.delivery.enabled && (
                                <>
                                    <Field label="Costo de envío" optional hint="Se suma al total del pedido a domicilio">
                                        <PriceInput value={s.delivery.fee ?? 0} onChange={(n) => setDelivery({ fee: n > 0 ? Math.min(n, 100) : undefined })} />
                                    </Field>
                                    <Field label="Nota de entrega" optional hint="Ej.: Solo dentro de la ciudad">
                                        <Input maxLength={80} autoComplete="off" autoCapitalize="sentences" value={s.delivery.note ?? ""} onChange={(e) => setDelivery({ note: e.target.value || undefined })} />
                                    </Field>
                                </>
                            )}
                        </div>
                    </Section>

                    <Section variant="secondary" title="Horario">
                        <div className="flex flex-col gap-4">
                            <Row icon={<IconLocal />} label="Atender solo en horario" hint={s.hours ? "Fuera de horario tu página dice «Cerrado ahora»" : "Hoy tu página siempre está abierta"}>
                                <Switch isSelected={!!s.hours} onChange={(c) => setS({ hours: c ? DEFAULT_HOURS : undefined })}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch>
                            </Row>
                            {s.hours && (
                                <ul className="flex flex-col gap-3">
                                    {DAYS.map((name, i) => {
                                        const d = s.hours![i];
                                        const set = (v: Hours[number] | null) => setS({ hours: s.hours!.map((x, j) => (j === i ? v : x)) as Hours });
                                        return (
                                            <li key={name} className="flex items-center gap-3">
                                                <Switch aria-label={`${name} abierto`} isSelected={!!d} onChange={(c) => set(c ? { open: "09:00", close: "21:00" } : null)}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch>
                                                <span className="w-24 text-base font-medium">{name}</span>
                                                {d ? (
                                                    <span className="flex flex-1 items-center gap-2">
                                                        <TimeInput label={`${name}: abre`} value={d.open} onChange={(v) => set({ ...d, open: v })} />
                                                        <span aria-hidden className="text-muted">a</span>
                                                        <TimeInput label={`${name}: cierra`} value={d.close} onChange={(v) => set({ ...d, close: v })} />
                                                    </span>
                                                ) : <span className="text-sm text-muted">Cerrado</span>}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </Section>

                    <Section variant="secondary" title="Formas de pago">
                        <div className="flex flex-col gap-5">
                            <Row icon={<IconDinero />} label="Efectivo"><Switch isSelected={s.payments.includes("efectivo")} onChange={() => togglePayment("efectivo")}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch></Row>
                            <Row icon={<IconDinero />} label="Transferencia"><Switch isSelected={s.payments.includes("transferencia")} onChange={() => togglePayment("transferencia")}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content></Switch></Row>
                        </div>
                    </Section>
                </Drawer.Body>
                <Drawer.Footer className="flex-col items-stretch">
                    {problem && <p role="alert" className="text-center text-sm text-danger">{problem}</p>}
                    <Button size="lg" className="w-full" isDisabled={busy || !!problem || !dirty}
                        onPress={async () => { setBusy(true); try { await onSave(f); } finally { setBusy(false); } }}>
                        {busy ? "Guardando…" : dirty ? "Guardar cambios" : "Sin cambios"}
                    </Button>
                </Drawer.Footer>
            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
    );
}
