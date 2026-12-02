import { Alert, Button, Drawer, Input, Switch, TextArea, toast } from "@heroui/react";
import { FileTrigger } from "react-aria-components";
import { useEffect, useMemo, useState } from "react";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { Field, PriceInput } from "@/components/panel/fields";
import { COLORS } from "@/components/panel/color-picker";
import { Confirm, IconButton, Section, SheetHead } from "./kit";
import { IconAgregar, IconBorrar, IconFoto } from "@/components/icons";
import { errorText } from "./PublishBar";
import { processPhoto, uploadPhoto, SHARP_MIN_WIDTH } from "@/lib/photo";
import { useStore, type Store } from "./PanelLayout";

export type Product = Store["draftMenu"]["products"][number];

// Límites de la spec §5.2 (el servidor los vuelve a comprobar en saveDraft).
const MAX_VARIANTS = 4, MAX_EXTRAS = 8, DESC_MAX = 140, NAME_MAX = 40;
const KIOSKO_URL = import.meta.env.VITE_KIOSKO_URL;
const uid = () => crypto.randomUUID().slice(0, 8);


// Modelo simple: un producto tiene VARIANTES (el cliente elige una) y EXTRAS (agrega los que quiera).
// Por dentro los extras son un único grupo de "elegir varias"; el servidor y el kiosko no cambian.
const EXTRAS_TITLE = "¿Quieres agregar algo?";
type Extra = Product["groups"][number]["options"][number];

/** ¿Usa solo el modelo simple? Los productos viejos con varias preguntas o "elegir una" no lo cumplen. */
const isSimple = (p: Product) => p.groups.length === 0 || (p.groups.length === 1 && p.groups[0].type === "many" && !p.groups[0].prefix);
const extrasOf = (p: Product): Extra[] => (isSimple(p) ? p.groups[0]?.options ?? [] : []);
const withExtras = (p: Product, options: Extra[]): Product =>
    ({ ...p, groups: options.length === 0 ? [] : [{ id: p.groups[0]?.id ?? uid(), title: EXTRAS_TITLE, type: "many" as const, options }] });
/** Convierte un producto con varias preguntas en una sola lista de extras (junta todas las opciones). */
const simplify = (p: Product): Product => withExtras({ ...p, groups: [] }, p.groups.flatMap((g) => g.options).slice(0, MAX_EXTRAS));

export function newProduct(): Product {
    return { id: uid(), name: "", desc: "", color: COLORS[2].hex, upsell: false, available: true, groups: [], variants: [{ id: uid(), label: "Único", price: 0 }] };
}

/** Primer problema del producto, escrito para el dueño; null si todo está bien. */
function problem(p: Product): string | null {
    if (!p.name.trim()) return "Escribe el nombre del producto.";
    if (p.variants.length > 1) {
        const i = p.variants.findIndex((v) => !v.label.trim());
        if (i >= 0) return `Escribe el nombre de la variante ${i + 1} (por ejemplo «Simple» o «Doble»).`;
    }
    const ei = extrasOf(p).findIndex((o) => !o.label.trim());
    if (ei >= 0) return `Escribe el nombre del extra ${ei + 1} (por ejemplo «Bebida» o «Papas extras»).`;
    return null;
}

export default function ProductSheet({
    product, total, onClose, onSave, onDelete, isNew: isNewProp,
}: {
    product: Product | null;
    total: number;
    isNew: boolean;
    onClose: () => void;
    onSave: (p: Product) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}) {
    const [p, setP] = useState<Product | null>(product);
    const [initial, setInitial] = useState<string>("");
    const [busy, setBusy] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [photoNote, setPhotoNote] = useState<{ srcW: number; srcH: number; kb: number } | null>(null);
    // Al cerrar, la hoja conserva el último contenido hasta que termina de bajar (si no, se vacía y «da un salto»).
    const [isNew, setIsNew] = useState(isNewProp);
    const [askDiscard, setAskDiscard] = useState(false);
    const [askDelete, setAskDelete] = useState(false);
    // Mientras se escribe (teclado abierto) el botón de guardar se esconde para no tapar el campo; vuelve al cerrar el teclado.
    const [typing, setTyping] = useState(false);
    // En un producto nuevo los errores se muestran en el formulario solo después de intentar agregarlo.
    const [tried, setTried] = useState(false);
    const requestTickets = useAction(api.images.requestUploadTicket);
    const brand = useStore().draftMenu.store.color;

    useEffect(() => {
        if (!product) return;
        setIsNew(isNewProp);
        setP(product);
        setInitial(JSON.stringify(product));
        setAskDiscard(false);
        setAskDelete(false);
        setPhotoNote(null);
        setTried(false);
    }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

    const dirty = useMemo(() => !!p && (isNew ? true : JSON.stringify(p) !== initial), [p, initial, isNew]);
    const err = p ? problem(p) : null;

    if (!p) return <Drawer.Backdrop isOpen={false} onOpenChange={() => {}}><Drawer.Content placement="bottom"><Drawer.Dialog /></Drawer.Content></Drawer.Backdrop>;

    const set = (patch: Partial<Product>) => setP({ ...p, ...patch });
    const setVariant = (i: number, patch: Partial<Product["variants"][number]>) => set({ variants: p.variants.map((x, j) => (j === i ? { ...x, ...patch } : x)) });

    function requestClose() {
        if (dirty && !askDiscard) { setAskDiscard(true); return; }
        onClose();
    }

    async function run(fn: () => Promise<void>) {
        setBusy(true);
        try { await fn(); } finally { setBusy(false); }
    }

    async function onPickPhoto(file: File | undefined) {
        if (!file || !p) return;
        setUploading(true);
        try {
            const photo = await processPhoto(file);
            const { storeId, tickets } = await requestTickets({ files: Object.keys(photo.files) });
            await uploadPhoto(KIOSKO_URL, storeId, photo, tickets);
            setP((cur) => cur && { ...cur, image: { key: `${storeId}/${photo.hash}`, widths: [480, 720, 1080], lqip: photo.lqip, w: photo.w, h: photo.h } });
            setPhotoNote({ srcW: photo.srcW, srcH: photo.srcH, kb: photo.kb });
            toast.success("Foto lista. Pulsa Guardar para conservarla.");
        } catch (e) {
            toast.danger(errorText(e, "No se pudo subir la foto"));
        } finally {
            setUploading(false);
        }
    }

    const single = p.variants.length === 1;
    const showErr = !isNew || tried;
    const badVariant = (v: { label: string }) => showErr && !single && !v.label.trim();
    const badExtra = (o: { label: string }) => showErr && !o.label.trim();
    const anyBadVariant = p.variants.some(badVariant);
    const anyBadExtra = extrasOf(p).some(badExtra);

    /** Producto nuevo: si falta algo, se marcan los campos y se baja al primero; si no, se guarda. */
    function submitNew() {
        if (err) {
            setTried(true);
            requestAnimationFrame(() => document.querySelector('.drawer__body [aria-invalid="true"]')?.scrollIntoView({ block: "center", behavior: "smooth" }));
            return;
        }
        void run(() => onSave(p!));
    }

    return (
        <>
        <Drawer.Backdrop isOpen={!!product} onOpenChange={(o) => !o && requestClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead title={p.name.trim() || "Nuevo producto"} subtitle={isNew ? "Completa lo básico y guarda." : undefined} />
                <Drawer.Body className={`flex flex-col gap-4 overflow-x-hidden text-base text-foreground [&>*]:shrink-0 ${!isNew && dirty ? "pb-24" : ""}`}
                    onFocusCapture={(e) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) setTyping(true); }}
                    onBlurCapture={() => setTyping(false)}>

                    <Section variant="secondary" title="Foto">
                        <div className="flex items-stretch gap-4">
                            <div className="size-24 shrink-0 overflow-hidden rounded-xl border" style={{ background: p.image ? `url(${p.image.lqip}) center/cover` : brand }}>
                                {p.image && <img src={`${KIOSKO_URL}/i/${p.image.key}-480.webp`} alt="" className="size-full object-cover" />}
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
                                {!p.image && <p className="text-sm text-muted">Sin foto, se muestra sobre el color de tu marca.</p>}
                                <FileTrigger acceptedFileTypes={["image/*"]} onSelect={(files) => onPickPhoto(files?.[0])}>
                                    <Button fullWidth variant="outline" isDisabled={uploading}>
                                        <IconFoto />{uploading ? "Subiendo…" : p.image ? "Cambiar foto" : "Subir foto"}
                                    </Button>
                                </FileTrigger>
                                {p.image && !uploading && <Button variant="ghost" size="sm" onPress={() => set({ image: undefined })}>Quitar foto</Button>}
                            </div>
                        </div>
                        {photoNote && photoNote.srcW < SHARP_MIN_WIDTH && (
                            <Alert status="warning" className="mt-3"><Alert.Indicator /><Alert.Content><Alert.Description>
                                Tu foto mide solo <b>{photoNote.srcW} × {photoNote.srcH} px</b> y en un celular se verá borrosa. Para que se vea nítida usa una de al menos <b>1080 px de ancho</b>: una foto tomada con tu celular sirve, y es mejor <b>vertical</b>.
                            </Alert.Description></Alert.Content></Alert>
                        )}
                        {photoNote && photoNote.srcW >= SHARP_MIN_WIDTH && (
                            <p className="mt-3 text-sm text-muted">Foto de {photoNote.srcW} × {photoNote.srcH} px, lista en buena calidad ({photoNote.kb} KB).</p>
                        )}
                    </Section>

                    {!isNew && (
                    <Section variant="secondary">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <p className="font-semibold">{p.available ? "Disponible" : "Agotado"}</p>
                                <p className="text-sm text-muted">{p.available ? "Tus clientes pueden pedirlo." : "Tus clientes lo ven como agotado."}</p>
                            </div>
                            <Switch aria-label="Disponible para pedir" isSelected={p.available} onChange={(v) => set({ available: v })}>
                                <Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Content>
                            </Switch>
                        </div>
                    </Section>
                    )}

                    <Section variant="secondary" title="Lo básico">
                        <div className="flex flex-col gap-4">
                            <Field label="Nombre" hint={`${p.name.length}/${NAME_MAX}`} error={showErr && !p.name.trim() ? "Escribe el nombre del producto." : null}>
                                <Input maxLength={NAME_MAX} autoComplete="off" autoCapitalize="sentences" enterKeyHint="next" placeholder="Ej.: Hamburguesa de la casa"
                                    value={p.name} onChange={(e) => set({ name: e.target.value })} />
                            </Field>
                            <Field label="Descripción" optional hint={`${p.desc.length}/${DESC_MAX} · lo que verá el cliente bajo el nombre`}>
                                <TextArea rows={2} maxLength={DESC_MAX} autoComplete="off" autoCapitalize="sentences" placeholder="Ej.: Carne a la brasa, queso y salsa"
                                    value={p.desc} onChange={(e) => set({ desc: e.target.value })} />
                            </Field>
                            <Field label="Etiqueta" optional hint="Un sello corto sobre el producto">
                                <Input maxLength={24} autoComplete="off" placeholder="Ej.: La más pedida" value={p.tag ?? ""} onChange={(e) => set({ tag: e.target.value || undefined })} />
                            </Field>
                        </div>
                    </Section>

                    {single ? (
                        <Section variant="secondary">
                            <div className="flex flex-col gap-3">
                                <Field label="Precio" hint="En dólares">
                                    <PriceInput value={p.variants[0].price} onChange={(n) => setVariant(0, { price: n })} />
                                </Field>
                                <Button fullWidth variant="secondary" onPress={() => set({ variants: [{ ...p.variants[0], label: "Sencilla" }, { id: uid(), label: "", price: p.variants[0].price }] })}>
                                    <IconAgregar />Tiene variantes (ej.: Doble y Sencilla)
                                </Button>
                            </div>
                        </Section>
                    ) : (
                        <Section variant="secondary" title="Variantes">
                            <p className="-mt-1 mb-3 text-sm text-muted">El cliente elige <b>una</b>. Ej.: Doble $8.00 · Sencilla $5.00.</p>
                            <div className="flex flex-col gap-3">
                                <div className="grid grid-cols-[minmax(0,1fr)_7rem_3rem] items-end gap-2 text-sm font-medium"><span>Nombre</span><span>Precio</span><span /></div>
                                {p.variants.map((v, i) => (
                                    <div key={v.id} className="grid grid-cols-[minmax(0,1fr)_7rem_3rem] items-center gap-2">
                                        <Input aria-label={`Nombre de la variante ${i + 1}`} aria-invalid={badVariant(v) ? true : undefined} autoComplete="off" autoCapitalize="sentences" placeholder="Ej.: Doble" value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} />
                                        <PriceInput aria-label={`Precio de ${v.label || `la variante ${i + 1}`}`} value={v.price} onChange={(n) => setVariant(i, { price: n })} />
                                        <IconButton label={`Quitar ${v.label || `variante ${i + 1}`}`} className="shrink-0 text-muted" onPress={() => set({ variants: p.variants.filter((_, j) => j !== i) })}><IconBorrar /></IconButton>
                                    </div>
                                ))}
                                {anyBadVariant && <p role="alert" className="text-sm text-danger">Escribe el nombre de cada variante (por ejemplo «Simple» o «Doble»).</p>}
                                {p.variants.length < MAX_VARIANTS && (
                                    <Button fullWidth variant="outline" onPress={() => set({ variants: [...p.variants, { id: uid(), label: "", price: p.variants[p.variants.length - 1].price }] })}><IconAgregar />Agregar variante</Button>
                                )}
                                {p.variants.length === 2 && (
                                    <Button variant="ghost" size="sm" className="text-muted" onPress={() => set({ variants: [{ ...p.variants[0], label: "Único" }] })}>Quitar las variantes y dejar un solo precio</Button>
                                )}
                            </div>
                        </Section>
                    )}

                    <Section variant="secondary" title="Extras">
                        {!isSimple(p) ? (
                            <div className="flex flex-col gap-3">
                                <p className="text-sm text-muted">Este producto usa opciones del formato anterior (varias preguntas). Simplifícalo para editarlo: se juntan todas sus opciones en una sola lista de extras.</p>
                                <Button fullWidth variant="outline" onPress={() => setP(simplify(p))}>Convertir a extras simples</Button>
                            </div>
                        ) : (
                            <>
                                <p className="-mt-1 mb-3 text-sm text-muted">Lo que el cliente puede <b>agregar</b>, cada cosa con su precio. Ej.: Bebida $1.00 · Papas extras $2.00. Son opcionales.</p>
                                <div className="flex flex-col gap-3">
                                    {extrasOf(p).length > 0 && (
                                        <div className="grid grid-cols-[minmax(0,1fr)_7rem_3rem] items-end gap-2 text-sm font-medium"><span>Nombre</span><span>Precio</span><span /></div>
                                    )}
                                    {extrasOf(p).map((o, i) => (
                                        <div key={o.id} className="grid grid-cols-[minmax(0,1fr)_7rem_3rem] items-center gap-2">
                                            <Input aria-label={`Nombre del extra ${i + 1}`} aria-invalid={badExtra(o) ? true : undefined} autoComplete="off" autoCapitalize="sentences" placeholder="Ej.: Bebida" value={o.label}
                                                onChange={(e) => setP(withExtras(p, extrasOf(p).map((x, j) => (j === i ? { ...x, label: e.target.value } : x))))} />
                                            <PriceInput aria-label={`Precio de ${o.label || `el extra ${i + 1}`}`} value={o.price}
                                                onChange={(n) => setP(withExtras(p, extrasOf(p).map((x, j) => (j === i ? { ...x, price: n } : x))))} />
                                            <IconButton label={`Quitar ${o.label || `extra ${i + 1}`}`} className="shrink-0 text-muted"
                                                onPress={() => setP(withExtras(p, extrasOf(p).filter((_, j) => j !== i)))}><IconBorrar /></IconButton>
                                        </div>
                                    ))}
                                    {anyBadExtra && <p role="alert" className="text-sm text-danger">Escribe el nombre de cada extra (por ejemplo «Bebida» o «Papas extras»).</p>}
                                    {extrasOf(p).length < MAX_EXTRAS ? (
                                        <Button fullWidth variant="outline" onPress={() => setP(withExtras(p, [...extrasOf(p), { id: uid(), label: "", price: 0 }]))}>
                                            <IconAgregar />{extrasOf(p).length === 0 ? "Agregar un extra" : "Agregar otro extra"}
                                        </Button>
                                    ) : (
                                        <p className="text-center text-sm text-muted">Máximo {MAX_EXTRAS} extras.</p>
                                    )}
                                </div>
                            </>
                        )}
                    </Section>

                    {!isNew && total > 1 && (
                        <Button fullWidth variant="danger-soft" isDisabled={busy} onPress={() => setAskDelete(true)}>
                            <IconBorrar />Eliminar producto
                        </Button>
                    )}

                    {isNew && (
                        <Button size="lg" fullWidth isDisabled={busy || uploading} onPress={submitNew}>
                            {busy ? "Guardando…" : "Agregar al menú"}
                        </Button>
                    )}
                </Drawer.Body>

                {/* Producto existente: botón flotante, solo cuando hay algo que guardar y no se está escribiendo. */}
                {!isNew && dirty && !typing && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4" style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}>
                        <Button size="lg" className="pointer-events-auto w-full shadow-overlay" isDisabled={busy || uploading || !!err} onPress={() => run(() => onSave(p))}>
                            {busy ? "Guardando…" : "Guardar cambios"}
                        </Button>
                    </div>
                )}

            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
        <Confirm
            isOpen={askDelete} onOpenChange={setAskDelete}
            heading={`¿Eliminar «${p.name || "este producto"}»?`}
            body="Se quita del borrador; si ya lo publicaste, deja de verse al publicar de nuevo."
            cancel="No, conservar" confirm="Sí, eliminar" busy={busy}
            onConfirm={() => run(() => onDelete(p.id))}
        />
        <Confirm
            isOpen={askDiscard} onOpenChange={setAskDiscard}
            heading="¿Salir sin guardar?" body="Tienes cambios sin guardar en este producto."
            cancel="Seguir editando" confirm="Descartar"
            onConfirm={onClose}
        />
        </>
    );
}
