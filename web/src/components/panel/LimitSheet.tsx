import { Button, Drawer } from "@heroui/react";
import { SheetHead } from "./kit";
import { IconAgregar, IconEditar, IconListo, IconReportes } from "@/components/icons";
import { LIMITS } from "../../../../shared/limits";

const POINTS = [
    {
        icon: <IconListo />,
        title: "Menos opciones, más pedidos",
        text: "Cuando el cliente ve una carta larga, se abruma y se va sin pedir. Con pocas opciones decide rápido.",
    },
    {
        icon: <IconReportes />,
        title: "Vende lo que mejor te sale",
        text: "Pon solo lo que más se vende, lo que más ganancia te deja y lo que puedes preparar rápido y siempre bien.",
    },
    {
        icon: <IconAgregar />,
        title: "Ofrece más sin llenar la carta",
        text: "Usa las variantes (Sencilla, Doble) y los extras (bebida, papas) para vender más con el mismo producto.",
    },
    {
        icon: <IconEditar />,
        title: "Cámbialos cuando quieras",
        text: "Prueba, mira qué se pide más en Reportes y cambia un producto por otro cuando haga falta.",
    },
];

/** Explica el límite de productos como una decisión de venta: una carta corta y enfocada, no el menú completo. */
export default function LimitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
    const max = LIMITS.products.max;
    return (
        <Drawer.Backdrop isOpen={open} onOpenChange={(o) => !o && onClose()}>
            <Drawer.Content placement="bottom"><Drawer.Dialog className="mx-auto w-full max-w-md">
                <SheetHead title={`¿Por qué solo ${max} productos?`} subtitle="Waadafood es para vender rápido, no es tu menú digital." />
                <Drawer.Body className="flex flex-col gap-5 text-base text-foreground [&>*]:shrink-0">
                    <p>
                        La idea es que te concentres en vender <b>tus {max} mejores productos</b>: los que realmente puedes
                        vender, no toda la carta. Un menú corto es más fácil de elegir y de atender.
                    </p>
                    <ul className="flex flex-col gap-4">
                        {POINTS.map((p) => (
                            <li key={p.title} className="flex items-start gap-3">
                                <span className="mt-0.5 text-accent [&_svg]:size-6">{p.icon}</span>
                                <div className="min-w-0">
                                    <p className="font-semibold">{p.title}</p>
                                    <p className="text-sm text-muted">{p.text}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Drawer.Body>
                <Drawer.Footer className="flex-col items-stretch">
                    <Button size="lg" className="w-full" onPress={onClose}>Entendido</Button>
                </Drawer.Footer>
            </Drawer.Dialog></Drawer.Content>
        </Drawer.Backdrop>
    );
}
