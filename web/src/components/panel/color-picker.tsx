import { ColorSwatchPicker } from "@heroui/react";

/** Paleta única del panel: 8 colores que se leen bien con texto blanco u oscuro en el kiosko. */
export const COLORS = [
    { hex: "#C8321F", name: "Rojo" },
    { hex: "#F28C28", name: "Naranja" },
    { hex: "#F4B400", name: "Mostaza" },
    { hex: "#2E8B57", name: "Verde" },
    { hex: "#138D90", name: "Turquesa" },
    { hex: "#2B6CB0", name: "Azul" },
    { hex: "#6B46C1", name: "Morado" },
    { hex: "#2B2522", name: "Carbón" },
] as const;

/**
 * Selector de color con 8 opciones fijas, en vez de una rueda libre: es más rápido y todos los colores
 * funcionan bien en el kiosko. Si el comercio ya tenía otro color (de antes), aparece primero como «Actual».
 */
export function ColorPicker({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
    const custom = !COLORS.some((c) => c.hex.toLowerCase() === value.toLowerCase());
    const options: { hex: string; name: string }[] = custom ? [{ hex: value, name: "Actual" }, ...COLORS] : [...COLORS];

    return (
        <ColorSwatchPicker aria-label={label} value={value} onChange={(c) => onChange(c.toString("hex").toUpperCase())} className="flex-wrap gap-3">
            {options.map((c) => (
                <ColorSwatchPicker.Item key={c.hex} color={c.hex} aria-label={c.name}>
                    <ColorSwatchPicker.Swatch />
                    <ColorSwatchPicker.Indicator />
                </ColorSwatchPicker.Item>
            ))}
        </ColorSwatchPicker>
    );
}
