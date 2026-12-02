import { Description, FieldError, InputGroup, Label, TextField } from "@heroui/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Campo con etiqueta SIEMPRE visible, ayuda y error (TextField de HeroUI: enlaza etiqueta, ayuda y error solo).
 *   <Field label="Nombre" hint="Como lo ven tus clientes" error={err}><Input value=… onChange=… /></Field>
 */
export function Field({
    label, hint, error, optional, className, children,
}: {
    label: string;
    hint?: string;
    error?: string | null;
    optional?: boolean;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <TextField isInvalid={!!error} className={cn("flex flex-col gap-1.5", className)}>
            <Label className="text-sm font-medium">
                {label}
                {optional && <span className="ml-1 font-normal text-muted">(opcional)</span>}
            </Label>
            {children}
            {error ? <FieldError>{error}</FieldError> : hint ? <Description>{hint}</Description> : null}
        </TextField>
    );
}

const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(2) : "0.00");
const parse = (t: string) => {
    const n = parseFloat(t.replace(",", ".").replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
};

/** Precio en dólares: teclado decimal, acepta coma o punto, selecciona todo al tocar y da formato 0.00 al salir. */
export function PriceInput({
    value, onChange, className, ...rest
}: { value: number; onChange: (n: number) => void; className?: string } & Omit<React.ComponentProps<"input">, "value" | "onChange" | "type">) {
    const [text, setText] = React.useState(fmt(value));
    const focused = React.useRef(false);
    React.useEffect(() => { if (!focused.current) setText(fmt(value)); }, [value]);
    return (
        <InputGroup className={cn("min-w-0", className)}>
            <InputGroup.Prefix>$</InputGroup.Prefix>
            <InputGroup.Input
                {...rest}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className="w-full min-w-0 tabular-nums"
                value={text}
                onFocus={(e) => { focused.current = true; e.currentTarget.select(); }}
                onChange={(e) => { setText(e.target.value); onChange(parse(e.target.value)); }}
                onBlur={() => { focused.current = false; setText(fmt(value)); }}
            />
        </InputGroup>
    );
}
