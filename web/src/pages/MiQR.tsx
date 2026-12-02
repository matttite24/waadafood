import { Button, Input, Tag, TagGroup, TextField, buttonVariants } from "@heroui/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import qrcode from "qrcode-generator";
import { Field } from "@/components/panel/fields";
import { useStore } from "@/components/panel/PanelLayout";
import { Confirm, Empty, Section } from "@/components/panel/kit";
import { IconAgregar, IconAtras, IconBorrar, IconDescargar, IconImprimir, IconQr } from "@/components/icons";

const STORAGE = "waada-qr-lugares";
const SRC_RE = /^[a-z0-9-]{2,30}$/;

/** Texto legible sobre el color de marca: oscuro si el color es claro, blanco si es oscuro. */
function readableOn(hex: string): string {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? "#1a1412" : "#ffffff";
}

const slugify = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);

function loadPlaces(): string[] {
    try {
        const v = JSON.parse(localStorage.getItem(STORAGE) ?? "[]");
        return Array.isArray(v) ? v.filter((x) => typeof x === "string" && SRC_RE.test(x)) : [];
    } catch {
        return [];
    }
}

/** QR en SVG, generado en el navegador (spec §12.6). */
function qrSvg(text: string): string {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
}

export default function MiQR() {
    const store = useStore();
    const [places, setPlaces] = useState<string[]>(loadPlaces);
    const [draft, setDraft] = useState("");
    const [current, setCurrent] = useState<string | null>(places[0] ?? null);
    const [askRemove, setAskRemove] = useState(false);

    const color = /^#[0-9a-f]{6}$/i.test(store.draftMenu.store.color) ? store.draftMenu.store.color : "#059460";
    const onBrand = readableOn(color);
    const url = current ? `https://waadafood.com/${store.slug}?src=${current}` : null;
    const svg = useMemo(() => (url ? qrSvg(url) : ""), [url]);
    const candidate = slugify(draft);

    function persist(next: string[]) {
        setPlaces(next);
        try { localStorage.setItem(STORAGE, JSON.stringify(next)); } catch { /* sin almacenamiento */ }
    }

    function add() {
        if (!SRC_RE.test(candidate)) return;
        persist(places.includes(candidate) ? places : [...places, candidate]);
        setCurrent(candidate);
        setDraft("");
    }

    function remove() {
        if (!current) return;
        const next = places.filter((p) => p !== current);
        persist(next);
        setCurrent(next[0] ?? null);
    }

    function download() {
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `qr-${store.slug}-${current}.svg`;
        a.click();
        URL.revokeObjectURL(a.href);
    }

    return (
        <div className="flex flex-col gap-4">
            <Link to="/cuenta" className={buttonVariants({ variant: "ghost", size: "sm", className: "self-start" })}><IconAtras />Cuenta</Link>

            <Section title="Crear un QR" icon={<IconQr />}>
                <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); add(); }}>
                    <Field label="Lugar donde lo vas a pegar" hint={draft && candidate ? `Se guardará como «${candidate}»` : "Terminal, colegio, parque… verás cuántos pedidos llegan de cada lugar."}>
                        <Input autoComplete="off" autoCapitalize="none" enterKeyHint="done" placeholder="Ej.: Terminal" value={draft} onChange={(e) => setDraft(e.target.value)} />
                    </Field>
                    <Button type="submit" fullWidth isDisabled={!SRC_RE.test(candidate)}><IconAgregar />Crear QR</Button>
                </form>
            </Section>

            {places.length > 0 && (
                <TagGroup aria-label="Lugares" selectionMode="single" disallowEmptySelection
                    selectedKeys={current ? new Set([current]) : new Set()}
                    onSelectionChange={(keys) => { const k = [...keys][0]; if (k) setCurrent(String(k)); }}>
                    <TagGroup.List>
                        {places.map((p) => <Tag key={p} id={p}>{p}</Tag>)}
                    </TagGroup.List>
                </TagGroup>
            )}

            {url ? (
                <Section>
                    <div className="flex flex-col gap-3">
                        <div className="rounded-2xl bg-white p-4" dangerouslySetInnerHTML={{ __html: svg }} />
                        <TextField aria-label="Enlace del QR" isReadOnly>
                            <Input value={url} onFocus={(e) => e.currentTarget.select()} />
                        </TextField>
                        <div className="grid grid-cols-2 gap-2">
                            <Button fullWidth variant="outline" onPress={download}><IconDescargar />Descargar</Button>
                            <Button fullWidth onPress={() => window.print()}><IconImprimir />Imprimir cartel</Button>
                        </div>
                        <Button fullWidth variant="danger-soft" onPress={() => setAskRemove(true)}><IconBorrar />Eliminar este lugar</Button>
                    </div>

                    {/* Cartel: solo se ve al imprimir (A5 o A6, spec §12.6). */}
                    <div id="poster" className="hidden" style={{ "--brand": color, "--on-brand": onBrand } as React.CSSProperties}>
                        <div className="poster-band">
                            <p className="poster-kicker">Pide fácil por WhatsApp</p>
                            <h1>{store.name}</h1>
                        </div>
                        <div className="poster-qr" dangerouslySetInnerHTML={{ __html: svg }} />
                        <h2>Escanea y pide</h2>
                        <p className="poster-copy">Elige tus productos y envía el pedido directo a nuestro WhatsApp.</p>
                        <ol className="poster-steps">
                            <li><b>1</b>Escanea</li>
                            <li><b>2</b>Elige</li>
                            <li><b>3</b>Envía</li>
                        </ol>
                        <div className="poster-foot">
                            <span>waadafood.com/{store.slug}</span>
                            <img src="/logo.svg" alt="Waada" />
                        </div>
                    </div>
                </Section>
            ) : (
                <Empty icon={<IconQr />} title="Crea tu primer QR" text="Escribe el nombre del lugar donde lo vas a pegar y pulsa Crear QR." />
            )}

            <Confirm isOpen={askRemove} onOpenChange={setAskRemove} heading={`¿Eliminar «${current ?? ""}»?`}
                body="Se quita de tu lista. El QR ya impreso con ese lugar seguirá funcionando, pero ya no podrás volver a descargarlo desde aquí."
                cancel="No, conservar" confirm="Sí, eliminar" onConfirm={remove} />
        </div>
    );
}
