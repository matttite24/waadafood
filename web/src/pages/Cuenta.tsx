import { Alert, Button, Checkbox, Chip, Input, Label, ProgressBar, Separator, Switch, Tabs, TextField, buttonVariants, toast } from "@heroui/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useStore } from "@/components/panel/PanelLayout";
import { Section } from "@/components/panel/kit";
import PublishBar, { errorText } from "@/components/panel/PublishBar";
import WhatsAppSheet from "@/components/panel/WhatsAppSheet";
import SlugSheet from "@/components/panel/SlugSheet";
import StoreSettingsSheet, { type ProfileForm } from "@/components/panel/StoreSettingsSheet";
import { IconAlerta, IconCompartir, IconCopiar, IconDinero, IconDomicilio, IconEditar, IconEnlace, IconLocal, IconOk, IconQr, IconSalir } from "@/components/icons";
import { useTheme } from "@/components/theme-provider";
import { usePush } from "@/lib/push";
import { formatWhatsApp } from "../../../shared/phone";
import { LIMITS } from "../../../shared/limits";
import { freeLimit, profileSteps } from "../../../shared/plan";

/** Una línea de dato de la tarjeta del local: ícono, nombre del dato, valor y una acción opcional. */
function Dato({ icon, label, action, children }: { icon: React.ReactNode; label: string; action?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-3">
            <span className="text-muted [&_svg]:size-5">{icon}</span>
            <div className="min-w-0 flex-1">
                <p className="text-sm text-muted">{label}</p>
                <div className="flex flex-wrap items-center gap-2 font-medium">{children}</div>
            </div>
            {action}
        </div>
    );
}

export default function Cuenta() {
    const store = useStore();
    const { logout } = useKindeAuth();
    const { theme, setTheme } = useTheme();
    const saveDraft = useMutation(api.stores.saveDraft);
    const updateProfile = useMutation(api.stores.updateProfile);
    const stats = useQuery(api.stats.summary);
    const [editing, setEditing] = useState(false);
    const [changingWa, setChangingWa] = useState(false);
    const [changingSlug, setChangingSlug] = useState(false);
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
            toast.danger(errorText(e, "No se pudo guardar"));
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

    async function onTogglePush(on: boolean) {
        if (!on) { await push.disable(); return; }
        const r = await push.enable();
        if (r === "ok") toast.success("Avisos activados");
        else if (r === "denied") toast.danger("Los bloqueaste en tu navegador. Actívalos en los ajustes del sitio.");
        else toast.danger("No se pudieron activar. Inténtalo de nuevo.");
    }

    async function onTestPush() {
        try {
            const r = await push.sendTest({});
            if (r.sent > 0) toast.success("Aviso enviado. Debería sonar en unos segundos.");
            else toast.danger("No se pudo enviar. Desactiva y vuelve a activar los avisos.");
        } catch (e) {
            toast.danger(errorText(e, "No se pudo enviar el aviso"));
        }
    }

    const used = stats?.month.quotaUsed ?? 0;
    const isFree = store.plan !== "pro";
    const limit = freeLimit(store);
    const pct = Math.min(100, Math.round((used / limit) * 100));
    const steps = profileSteps(store);
    const stepsDone = steps.filter((x) => x.done).length;
    const entrega = [delivery.enabled && "Domicilio", delivery.pickup && "Retiro"].filter(Boolean).join(" y ") || "Sin configurar";
    const pagos = payments.map((p) => (p === "efectivo" ? "Efectivo" : "Transferencia")).join(" y ") || "Sin configurar";

    return (
        <div className="flex flex-col gap-4">
            <Section title={store.name} icon={<IconLocal />} action={<Button size="sm" variant="outline" onPress={() => setEditing(true)}><IconEditar />Editar</Button>}>
                <div className="flex flex-col gap-3">
                    <Dato icon={<IconCompartir />} label="WhatsApp de pedidos"
                        action={<Button size="sm" variant="ghost" onPress={() => setChangingWa(true)}>Cambiar</Button>}>
                        {formatWhatsApp(store.waNumber)}
                        <Chip size="sm" variant="soft" color={store.waVerified ? "success" : "warning"}>{store.waVerified ? "Verificado" : "Sin verificar"}</Chip>
                    </Dato>
                    <Separator />
                    <Dato icon={<IconDomicilio />} label="Entrega">
                        {entrega}{delivery.enabled && delivery.fee ? ` · envío $${delivery.fee.toFixed(2)}` : ""}
                    </Dato>
                    <Separator />
                    <Dato icon={<IconDinero />} label="Formas de pago">{pagos}</Dato>
                </div>
            </Section>

            <Section title="Tu página de pedidos" icon={<IconEnlace />} action={<Button size="sm" variant="outline" onPress={() => setChangingSlug(true)}><IconEditar />Cambiar</Button>}>
                <div className="flex flex-col gap-3">
                    <TextField aria-label="Enlace de tu página" isReadOnly>
                        <Input value={link} onFocus={(e) => e.currentTarget.select()} />
                    </TextField>
                    <div className="grid grid-cols-2 gap-2">
                        <Button fullWidth variant="outline" onPress={onCopy}><IconCopiar />Copiar</Button>
                        <Button fullWidth variant="outline" onPress={onShare}><IconCompartir />Compartir</Button>
                    </div>
                    <Link to="/cuenta/qr" className={buttonVariants({ variant: "secondary", fullWidth: true })}><IconQr />Mi QR para imprimir</Link>
                </div>
            </Section>

            <Section title={isFree ? "Plan gratuito" : "Plan Pro"} action={<Chip size="sm" variant="soft" color={isFree ? "default" : "accent"}>{isFree ? "Gratis" : "Pro"}</Chip>}>
                {isFree ? (
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-baseline justify-between">
                                <span className="text-sm text-muted">Pedidos de este mes</span>
                                <span className="font-semibold tabular-nums">{used} de {limit}</span>
                            </div>
                            <ProgressBar aria-label="Pedidos de este mes" value={pct} color={pct >= 80 ? "warning" : "accent"}>
                                <ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track>
                            </ProgressBar>
                            <p className="text-sm text-muted">Pasado el límite, tus clientes siguen pidiendo, pero el detalle se oculta aquí hasta activar Pro.</p>
                        </div>

                        {store.bonusUnlocked ? (
                            <Alert status="success">
                                <Alert.Indicator />
                                <Alert.Content>
                                    <Alert.Title>Perfil completo</Alert.Title>
                                    <Alert.Description>Ganaste {LIMITS.freeBonusOrders} pedidos gratis más cada mes.</Alert.Description>
                                </Alert.Content>
                            </Alert>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <p className="font-semibold">Gana +{LIMITS.freeBonusOrders} pedidos al mes <span className="font-normal text-muted">({stepsDone} de {steps.length} pasos)</span></p>
                                {steps.map((x) => (
                                    <Checkbox key={x.id} isSelected={x.done} isReadOnly aria-label={x.label}>
                                        <Checkbox.Content>
                                            <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
                                            <Label>{x.label}</Label>
                                        </Checkbox.Content>
                                    </Checkbox>
                                ))}
                                <p className="text-sm text-muted">Cuenta lo que ven tus clientes: publica los cambios para que sumen.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <p>Pedidos ilimitados y reportes completos.</p>
                )}
            </Section>

            <Section title="Avisos de pedidos" icon={<IconAlerta />}>
                <div className="flex flex-col gap-3">
                    {(push.state === "on" || push.state === "off") && (
                        <>
                            <div className="flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="font-semibold">{push.state === "on" ? "Activados en este dispositivo" : "Desactivados"}</p>
                                    <p className="text-sm text-muted">{push.state === "on" ? "Te avisamos de cada pedido aunque la app esté cerrada." : "Entérate de cada pedido aunque tengas la app cerrada o el teléfono bloqueado."}</p>
                                </div>
                                <Switch aria-label="Avisos de pedidos" isSelected={push.state === "on"} isDisabled={push.busy} onChange={onTogglePush}>
                                    <Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content>
                                </Switch>
                            </div>
                            {push.state === "on" && <Button variant="secondary" fullWidth onPress={onTestPush}><IconOk />Enviar aviso de prueba</Button>}
                        </>
                    )}
                    {push.state === "denied" && (
                        <Alert status="warning">
                            <Alert.Indicator />
                            <Alert.Content>
                                <Alert.Title>Bloqueaste los avisos</Alert.Title>
                                <Alert.Description>Para volver a activarlos, entra a los ajustes del sitio (el candado junto a la dirección) y permite las notificaciones.</Alert.Description>
                            </Alert.Content>
                        </Alert>
                    )}
                    {push.state === "needs-install" && (
                        <Alert status="accent">
                            <Alert.Indicator />
                            <Alert.Content>
                                <Alert.Title>Instala Waada para recibir avisos</Alert.Title>
                                <Alert.Description>
                                    En iPhone los avisos funcionan desde la pantalla de inicio:
                                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                                        <li>Toca <b>Compartir</b> (el cuadro con una flecha hacia arriba) en Safari.</li>
                                        <li>Elige <b>Añadir a pantalla de inicio</b>.</li>
                                        <li>Abre Waada desde ese ícono y vuelve aquí para activar los avisos.</li>
                                    </ol>
                                </Alert.Description>
                            </Alert.Content>
                        </Alert>
                    )}
                    {push.state === "unsupported" && (
                        <Alert>
                            <Alert.Indicator />
                            <Alert.Content>
                                <Alert.Description>Este navegador no permite avisos. Prueba con Chrome, o con Safari actualizado en iPhone.</Alert.Description>
                            </Alert.Content>
                        </Alert>
                    )}
                    {push.canInstall && <Button variant="outline" fullWidth onPress={() => void push.installApp()}>Instalar la app en este dispositivo</Button>}
                </div>
            </Section>

            <Section title="Apariencia">
                <Tabs selectedKey={theme} onSelectionChange={(k) => setTheme(k as "light" | "dark" | "system")}>
                    <Tabs.ListContainer>
                        <Tabs.List aria-label="Apariencia">
                            <Tabs.Tab id="light">Claro<Tabs.Indicator /></Tabs.Tab>
                            <Tabs.Tab id="dark">Oscuro<Tabs.Indicator /></Tabs.Tab>
                            <Tabs.Tab id="system">Sistema<Tabs.Indicator /></Tabs.Tab>
                        </Tabs.List>
                    </Tabs.ListContainer>
                </Tabs>
            </Section>

            <Button variant="danger-soft" fullWidth onPress={() => logout()}><IconSalir />Cerrar sesión</Button>

            <PublishBar store={store} />
            <SlugSheet open={changingSlug} current={store.slug} onClose={() => setChangingSlug(false)} />
            <WhatsAppSheet open={changingWa} current={store.waNumber} onClose={() => setChangingWa(false)} />
            <StoreSettingsSheet open={editing} store={store} onClose={() => setEditing(false)} onSave={onSaveProfile} />
        </div>
    );
}
