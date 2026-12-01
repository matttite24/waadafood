import { useState } from "react";
import { Link } from "react-router-dom";
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/panel/PanelLayout";
import { Section } from "@/components/panel/kit";
import PublishBar, { errorText } from "@/components/panel/PublishBar";
import WhatsAppSheet from "@/components/panel/WhatsAppSheet";
import StoreSettingsSheet, { type ProfileForm } from "@/components/panel/StoreSettingsSheet";
import { IconCompartir, IconCopiar, IconDomicilio, IconDinero, IconEditar, IconEnlace, IconLocal, IconQr, IconSalir, IconOk, IconAviso } from "@/components/icons";
import { usePush } from "@/lib/push";
import { formatWhatsApp } from "../../../shared/phone";
import { LIMITS } from "../../../shared/limits";
import { freeLimit, profileSteps } from "../../../shared/plan";

export default function Cuenta() {
    const store = useStore();
    const { logout } = useKindeAuth();
    const saveDraft = useMutation(api.stores.saveDraft);
    const updateProfile = useMutation(api.stores.updateProfile);
    const stats = useQuery(api.stats.summary);
    const [editing, setEditing] = useState(false);
    const [changingWa, setChangingWa] = useState(false);
    const push = usePush();
    const link = `https://waadafood.com/${store.slug}`;
    const { delivery, payments } = store.draftMenu.store;

    async function onSaveProfile(f: ProfileForm) {
        try {
            await updateProfile({ name: f.name, category: f.category || undefined });
            await saveDraft({ menu: { ...store.draftMenu, store: { ...f.settings, name: f.name.trim() } } });
            toast.success("Guardado. Publica para que tus clientes lo vean.");
            setEditing(false);
        } catch (e) {
            toast.error(errorText(e, "No se pudo guardar"));
        }
    }

    async function onCopy() {
        await navigator.clipboard.writeText(link);
        toast.success("Enlace copiado");
    }

    async function onShare() {
        if (navigator.share) await navigator.share({ title: store.name, url: link }).catch(() => {});
        else await onCopy();
    }

    const used = stats?.month.orders ?? 0;
    const isFree = store.plan !== "pro";
    const limit = freeLimit(store);
    const pct = Math.min(100, Math.round((used / limit) * 100));
    const steps = profileSteps(store);
    const stepsDone = steps.filter((x) => x.done).length;

    return (
        <>
            <h1 className="mb-4 text-2xl font-bold">Cuenta</h1>

            <div className="flex flex-col gap-4">
                <Section title="Tu página de pedidos" icon={<IconEnlace />}>
                    <p className="mb-3 break-all rounded-xl bg-muted px-3 py-3 text-base font-medium">{link}</p>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" onClick={onCopy}><IconCopiar />Copiar</Button>
                        <Button variant="outline" onClick={onShare}><IconCompartir />Compartir</Button>
                    </div>
                    <Button asChild variant="soft" className="mt-2 w-full"><Link to="/cuenta/qr"><IconQr />Mi QR para imprimir</Link></Button>
                </Section>

                <Section title="Avisos de pedidos">
                    {push.state === "on" && (
                        <>
                            <p className="flex items-center gap-2 text-base font-medium text-primary"><IconOk weight="bold" className="size-5" />Activados en este dispositivo</p>
                            <p className="mt-1 text-sm text-muted-foreground">Te avisamos de cada pedido aunque la app esté cerrada.</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Button variant="soft" onClick={async () => {
                                    try { const r = await push.sendTest({}); toast[r.sent > 0 ? "success" : "error"](r.sent > 0 ? "Aviso enviado. Debería sonar en unos segundos." : "No se pudo enviar. Desactiva y vuelve a activar los avisos."); }
                                    catch (e) { toast.error(errorText(e, "No se pudo enviar el aviso")); }
                                }}>Enviar aviso de prueba</Button>
                                <Button variant="ghost" disabled={push.busy} onClick={() => void push.disable()}>Desactivar</Button>
                            </div>
                        </>
                    )}
                    {push.state === "off" && (
                        <>
                            <p className="text-base">Entérate de cada pedido aunque tengas la app cerrada o el teléfono bloqueado.</p>
                            <Button className="mt-3 w-full" disabled={push.busy} onClick={async () => {
                                const r = await push.enable();
                                if (r === "ok") toast.success("Avisos activados"); else if (r === "denied") toast.error("Los bloqueaste en tu navegador. Actívalos en los ajustes del sitio."); else toast.error("No se pudieron activar. Inténtalo de nuevo.");
                            }}>{push.busy ? "Activando…" : "Activar avisos"}</Button>
                        </>
                    )}
                    {push.state === "denied" && <p className="text-base">Bloqueaste los avisos en este navegador. Para volver a activarlos, entra a los ajustes del sitio (el candado junto a la dirección) y permite las notificaciones.</p>}
                    {push.state === "needs-install" && (
                        <div className="text-base">
                            <p>En iPhone los avisos funcionan cuando instalas Waada en tu pantalla de inicio:</p>
                            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                                <li>Toca el botón <b>Compartir</b> (el cuadro con una flecha hacia arriba) en Safari.</li>
                                <li>Elige <b>Añadir a pantalla de inicio</b>.</li>
                                <li>Abre Waada desde ese ícono y vuelve a esta pantalla para activar los avisos.</li>
                            </ol>
                        </div>
                    )}
                    {push.state === "unsupported" && <p className="text-base text-muted-foreground">Este navegador no permite avisos. Prueba con Chrome, o con Safari actualizado en iPhone.</p>}
                    {push.canInstall && <Button variant="outline" className="mt-3 w-full" onClick={() => void push.installApp()}>Instalar la app en este dispositivo</Button>}
                </Section>

                <Section title={store.name} icon={<IconLocal />} action={<Button size="sm" variant="outline" onClick={() => setEditing(true)}><IconEditar />Editar</Button>}>
                    <ul className="space-y-2 text-base">
                        <li className="flex items-center gap-3"><span className="text-muted-foreground">WhatsApp</span><span className="font-medium">{formatWhatsApp(store.waNumber)}</span><Button size="sm" variant="ghost" className="ml-auto" onClick={() => setChangingWa(true)}>Cambiar</Button></li>
                        <li className="flex items-center gap-3">
                            {store.waVerified
                                ? <span className="flex items-center gap-1.5 text-sm text-emerald-700"><IconOk weight="bold" className="size-4" />Número verificado</span>
                                : <span className="flex items-center gap-1.5 text-sm text-amber-700"><IconAviso weight="fill" className="size-4" />Número sin verificar</span>}
                        </li>
                        <li className="flex items-center gap-3"><IconDomicilio className="size-5 text-muted-foreground" />{[delivery.enabled && "Domicilio", delivery.pickup && "Retiro"].filter(Boolean).join(" y ") || "Sin configurar"}{delivery.enabled && delivery.fee ? ` · envío $${delivery.fee.toFixed(2)}` : ""}</li>
                        <li className="flex items-center gap-3"><IconDinero className="size-5 text-muted-foreground" />{payments.map((p) => (p === "efectivo" ? "Efectivo" : "Transferencia")).join(" y ") || "Sin configurar"}</li>
                    </ul>
                </Section>

                <Section title={isFree ? "Plan gratuito" : "Plan Pro"}>
                    {isFree ? (
                        <>
                            <div className="mb-2 flex items-baseline justify-between">
                                <span className="text-sm text-muted-foreground">Pedidos de este mes</span>
                                <span className="font-semibold tabular-nums">{used} de {limit}</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-muted" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit}>
                                <div className={`h-2.5 rounded-full ${pct >= 80 ? "bg-amber-500" : "bg-primary"}`} style={{ width: `${pct}%` }} />
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">Pasado el límite, tus clientes siguen pidiendo, pero el detalle se oculta aquí hasta activar Pro.</p>

                            {store.bonusUnlocked ? (
                                <p className="mt-4 flex items-start gap-2 rounded-xl bg-primary/10 p-3 text-sm font-medium text-primary">
                                    <IconOk weight="bold" className="mt-0.5 size-4 shrink-0" />
                                    Perfil completo: ganaste {LIMITS.freeBonusOrders} pedidos gratis más cada mes.
                                </p>
                            ) : (
                                <div className="mt-4 rounded-xl border border-border p-3">
                                    <p className="text-sm font-semibold">Completa tu perfil y gana +{LIMITS.freeBonusOrders} pedidos al mes <span className="font-normal text-muted-foreground">({stepsDone} de {steps.length})</span></p>
                                    <ul className="mt-2 space-y-1.5">
                                        {steps.map((x) => (
                                            <li key={x.id} className={`flex items-start gap-2 text-sm ${x.done ? "text-muted-foreground line-through" : ""}`}>
                                                <span className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${x.done ? "bg-primary text-primary-foreground" : "border border-border"}`}>
                                                    {x.done && <IconOk weight="bold" className="size-3" />}
                                                </span>
                                                {x.label}
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="mt-2 text-xs text-muted-foreground">Cuenta lo que ven tus clientes: publica los cambios para que sumen.</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-base">Pedidos ilimitados y reportes completos.</p>
                    )}
                </Section>

                <Button variant="ghost" className="text-muted-foreground" onClick={() => logout()}><IconSalir />Cerrar sesión</Button>
            </div>

            <div className="h-36" />
            <PublishBar store={store} />
            <WhatsAppSheet open={changingWa} current={store.waNumber} onClose={() => setChangingWa(false)} />
            <StoreSettingsSheet open={editing} store={store} onClose={() => setEditing(false)} onSave={onSaveProfile} />
        </>
    );
}
