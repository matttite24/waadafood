// Íconos del panel (Hugeicons, trazo redondeado) con nombres por significado, no por dibujo:
// se importan siempre desde aquí.
//   import { IconBorrar } from "@/components/icons";
//   <IconBorrar />                 → tamaño 1em y grosor por defecto
//   <IconOk weight="bold" />       → trazo más grueso (énfasis)
//   <IconListo weight="fill" />    → cuerpo teñido con el color del ícono (estado activo)
// Para otro ícono, añádelo a la lista de abajo con un nombre que diga para qué sirve.
import { forwardRef } from "react";
import type { ComponentProps } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
    Invoice01Icon,
    MenuRestaurantIcon,
    AnalyticsUpIcon,
    UserCircleIcon,
    Add01Icon,
    Delete02Icon,
    PencilEdit02Icon,
    ViewIcon,
    Copy01Icon,
    Share08Icon,
    QrCodeIcon,
    Download01Icon,
    PrinterIcon,
    VolumeHighIcon,
    VolumeOffIcon,
    Location01Icon,
    BikeIcon,
    Store01Icon,
    Tick02Icon,
    CheckmarkCircle02Icon,
    CancelCircleIcon,
    Cancel01Icon,
    ArrowUp01Icon,
    ArrowDown01Icon,
    ArrowLeft01Icon,
    Camera01Icon,
    Image01Icon,
    Alert02Icon,
    InformationCircleIcon,
    Clock01Icon,
    LockIcon,
    Logout01Icon,
    Link01Icon,
    Dollar01Icon,
    Notification01Icon,
    HourglassIcon,
} from "@hugeicons/core-free-icons";

type IconProps = Omit<ComponentProps<typeof HugeiconsIcon>, "icon"> & {
    /** "bold" engrosa el trazo. "fill" tiñe el cuerpo con el color actual: la versión gratis de Hugeicons no trae sólidos. */
    weight?: "regular" | "bold" | "fill";
};

function make(icon: IconSvgElement) {
    return forwardRef<SVGSVGElement, IconProps>(({ weight = "regular", strokeWidth, ...props }, ref) => (
        <HugeiconsIcon
            ref={ref}
            icon={icon}
            size="1em"
            strokeWidth={strokeWidth ?? (weight === "bold" ? 2.25 : 1.5)}
            {...(weight === "fill" ? { fill: "currentColor", fillOpacity: 0.28 } : {})}
            {...props}
        />
    ));
}

export const IconPedidos = make(Invoice01Icon);
export const IconMenu = make(MenuRestaurantIcon);
export const IconReportes = make(AnalyticsUpIcon);
export const IconCuenta = make(UserCircleIcon);
export const IconAgregar = make(Add01Icon);
export const IconBorrar = make(Delete02Icon);
export const IconEditar = make(PencilEdit02Icon);
export const IconVista = make(ViewIcon);
export const IconCopiar = make(Copy01Icon);
export const IconCompartir = make(Share08Icon);
export const IconQr = make(QrCodeIcon);
export const IconDescargar = make(Download01Icon);
export const IconImprimir = make(PrinterIcon);
export const IconSonido = make(VolumeHighIcon);
export const IconSinSonido = make(VolumeOffIcon);
export const IconUbicacion = make(Location01Icon);
export const IconDomicilio = make(BikeIcon);
export const IconLocal = make(Store01Icon);
export const IconOk = make(Tick02Icon);
export const IconListo = make(CheckmarkCircle02Icon);
export const IconCancelado = make(CancelCircleIcon);
export const IconCerrar = make(Cancel01Icon);
export const IconSubir = make(ArrowUp01Icon);
export const IconBajar = make(ArrowDown01Icon);
export const IconAtras = make(ArrowLeft01Icon);
export const IconFoto = make(Camera01Icon);
export const IconImagen = make(Image01Icon);
export const IconAviso = make(Alert02Icon);
export const IconInfo = make(InformationCircleIcon);
export const IconReloj = make(Clock01Icon);
export const IconBloqueado = make(LockIcon);
export const IconSalir = make(Logout01Icon);
export const IconEnlace = make(Link01Icon);
export const IconDinero = make(Dollar01Icon);
export const IconAlerta = make(Notification01Icon);
export const IconEspera = make(HourglassIcon);
