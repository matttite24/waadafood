import { AlertDialog, Button, Card, Chip, Drawer, Spinner as HSpinner } from "@heroui/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Tarjeta con título opcional: el bloque básico de cualquier pantalla. */
export function Section({ title, icon, action, className, variant, children }: {
    variant?: "default" | "secondary";
    title?: string; icon?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode;
}) {
    return (
        <Card variant={variant} className={className}>
            {(title || action) && (
                <Card.Header className="flex-row items-center justify-between gap-2">
                    <Card.Title className="flex items-center gap-2 [&_svg]:size-5 [&_svg]:text-muted">{icon}{title}</Card.Title>
                    {action}
                </Card.Header>
            )}
            <Card.Content>{children}</Card.Content>
        </Card>
    );
}

export function Spinner({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center justify-center py-20", className)} role="status" aria-label="Cargando">
            <HSpinner size="lg" color="accent" />
        </div>
    );
}

/** Estado vacío con ícono y, si ayuda, un botón de acción. */
export function Empty({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
            <div className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-default text-muted [&_svg]:size-7">{icon}</div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="max-w-xs text-sm text-muted">{text}</p>
            {action && <div className="mt-3">{action}</div>}
        </div>
    );
}

/** Botón de solo ícono: SIEMPRE lleva `label` (lo leen los lectores de pantalla) y mide 48 px. */
export function IconButton({ label, className, children, ...rest }: { label: string } & Omit<React.ComponentProps<typeof Button>, "children"> & { children: React.ReactNode }) {
    return (
        <Button variant="ghost" isIconOnly aria-label={label} className={className} {...rest}>
            {children}
        </Button>
    );
}

/** Encabezado de hoja inferior: ✕ de cierre, título y subtítulo opcional. */
export function SheetHead({ title, subtitle, action }: { title: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode }) {
    return (
        <>
            <Drawer.CloseTrigger />
            <Drawer.Header className="flex-row items-start justify-between gap-3 pr-10">
                <div className="min-w-0">
                    <Drawer.Heading className="truncate text-xl font-semibold">{title}</Drawer.Heading>
                    {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
                </div>
                {action}
            </Drawer.Header>
        </>
    );
}

const STATUS: Record<string, "warning" | "accent" | "success" | "danger"> = {
    enviado: "accent",
    confirmado: "warning",
    entregado: "success",
    cancelado: "danger",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
    return <Chip color={STATUS[status] ?? "default"} variant={status === "enviado" ? "primary" : "soft"}>{label}</Chip>;
}

/** Confirmación de una acción delicada (eliminar, descartar cambios): AlertDialog de HeroUI. */
export function Confirm({ isOpen, onOpenChange, heading, body, cancel, confirm, busy, onConfirm }: {
    isOpen: boolean; onOpenChange: (open: boolean) => void; heading: string; body: string;
    cancel: string; confirm: string; busy?: boolean; onConfirm: () => void;
}) {
    return (
        <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
            <AlertDialog.Container>
                <AlertDialog.Dialog className="sm:max-w-[400px]">
                    <AlertDialog.Header>
                        <AlertDialog.Icon status="danger" />
                        <AlertDialog.Heading>{heading}</AlertDialog.Heading>
                    </AlertDialog.Header>
                    <AlertDialog.Body><p>{body}</p></AlertDialog.Body>
                    <AlertDialog.Footer>
                        <Button slot="close" variant="tertiary">{cancel}</Button>
                        <Button variant="danger" isDisabled={busy} onPress={() => { onConfirm(); onOpenChange(false); }}>{confirm}</Button>
                    </AlertDialog.Footer>
                </AlertDialog.Dialog>
            </AlertDialog.Container>
        </AlertDialog.Backdrop>
    );
}
