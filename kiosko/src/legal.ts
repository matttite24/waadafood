import { FAVICON, LOGO } from "./landing";

/**
 * Páginas legales: /privacidad y /terminos. HTML estático, sin JavaScript. Texto en lenguaje llano.
 * CONTACTO: correo al que escriben para ejercer sus derechos. Mientras esté vacío no se muestra ninguno.
 */
const CONTACTO = "";
const ACTUALIZADO = "1 de diciembre de 2026";

const CSS = `
*{box-sizing:border-box;margin:0}
body{font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1a1412;background:#fff;-webkit-font-smoothing:antialiased}
.wrap{max-width:680px;margin:auto;padding:0 20px}
header{padding:calc(16px + env(safe-area-inset-top)) 0 8px;text-align:center}
header a{display:inline-block;border:1px solid #e8e2d8;border-radius:99px;padding:9px 20px;box-shadow:0 8px 24px -10px rgba(26,20,18,.25)}
.logo{display:block;height:20px;width:auto}
h1{font-size:clamp(28px,7vw,38px);line-height:1.1;letter-spacing:-.015em;margin:28px 0 6px}
.upd{color:#6b625a;font-size:14px;margin-bottom:24px}
h2{font-size:21px;line-height:1.2;margin:30px 0 8px}
p,li{color:#3a322c}
p+p{margin-top:10px}
ul{padding-left:22px;margin-top:8px}
li+li{margin-top:6px}
a{color:#046f49}
.box{background:#f3faf6;border-radius:16px;padding:14px 16px;margin-top:14px}
footer{margin-top:44px;padding:22px 0 calc(32px + env(safe-area-inset-bottom));border-top:1px solid #e8e2d8;font-size:14px;color:#6b625a;text-align:center}
footer a{margin:0 8px}
`;

const contacto = CONTACTO
    ? `Escríbenos a <a href="mailto:${CONTACTO}">${CONTACTO}</a>.`
    : "Puedes escribirnos desde el botón de ayuda de tu panel o por WhatsApp al número que aparece en waadafood.com.";

function page(title: string, desc: string, body: string): string {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} · Waada</title>
<meta name="description" content="${desc}">
<link rel="icon" href="${FAVICON}">
<style>${CSS}</style></head><body>
<header><a href="/" aria-label="Waada, inicio">${LOGO}</a></header>
<main class="wrap">${body}</main>
<footer><a href="/privacidad">Privacidad</a>·<a href="/terminos">Términos</a>·<a href="/">Inicio</a></footer>
</body></html>`;
}

const PRIVACIDAD = `
<h1>Política de privacidad</h1>
<p class="upd">Actualizada el ${ACTUALIZADO}</p>
<p>Waada (waadafood.com) es una herramienta para que un restaurante reciba pedidos por WhatsApp. Aquí explicamos qué datos usamos, para qué y qué puedes hacer con ellos. Escribimos para personas, no para abogados.</p>

<h2>Si pides comida en la página de un restaurante</h2>
<p>Cuando haces un pedido te pedimos solo lo necesario:</p>
<ul>
<li><b>Tu nombre</b>, para que el local sepa a quién entregar.</li>
<li><b>Tu ubicación</b>, solo si pulsas «Enviar mi ubicación» y aceptas el permiso del navegador. Si prefieres, escribes tu dirección.</li>
<li><b>Una referencia</b> de entrega, lo que elijas, la forma de pago y el contenido del pedido.</li>
</ul>
<p>Esos datos llegan al restaurante en un mensaje de WhatsApp que tú mismo envías, y los guardamos para que el local vea su pedido en su panel. No los vendemos ni los usamos para publicidad. Tu navegador guarda un código anónimo de la visita para que el pedido no se duplique; no sirve para identificarte.</p>

<h2>Si eres un restaurante</h2>
<p>Guardamos tu cuenta (correo y acceso, que gestiona nuestro proveedor de inicio de sesión), el nombre y el WhatsApp de tu local, tu menú y tus fotos, y los pedidos que reciben tus clientes. Los usamos para que el servicio funcione, para avisarte de pedidos nuevos y para mostrarte reportes de tu propio local.</p>

<h2>Con quién los compartimos</h2>
<ul>
<li><b>El restaurante</b> al que haces el pedido.</li>
<li><b>Proveedores que hacen funcionar Waada:</b> Kinde (inicio de sesión), Convex (base de datos) y Cloudflare (alojamiento y fotos). Tratan los datos por encargo nuestro.</li>
<li><b>WhatsApp (Meta)</b>, cuando envías tu mensaje. Sus reglas aplican a esa conversación.</li>
</ul>
<p>No vendemos datos personales.</p>

<h2>Cookies</h2>
<p>No usamos cookies de seguimiento ni de publicidad. El navegador guarda de forma temporal el avance de tu pedido para que el botón «atrás» funcione.</p>

<h2>Cuánto tiempo los guardamos</h2>
<p>Los pedidos se guardan mientras el local tenga su cuenta activa, para que pueda consultarlos. Puedes pedir que borremos tus datos en cualquier momento.</p>

<h2>Tus derechos</h2>
<p>Según la Ley Orgánica de Protección de Datos Personales de Ecuador puedes pedir acceso, rectificación, eliminación u oposición al uso de tus datos, y retirar tu consentimiento. ${contacto} Responderemos en un plazo razonable.</p>
<div class="box">Si la ubicación te incomoda, no la compartas: escribir la dirección funciona igual.</div>
`;

const TERMINOS = `
<h1>Términos de uso</h1>
<p class="upd">Actualizados el ${ACTUALIZADO}</p>
<p>Al usar Waada aceptas estas reglas. Si algo no te convence, escríbenos antes de usarlo.</p>

<h2>Qué es Waada</h2>
<p>Waada ofrece a restaurantes una página de pedidos y un panel. Los clientes piden en la página y el pedido llega al WhatsApp del local. <b>Waada no vende comida, no entrega y no cobra los pedidos:</b> la venta es entre el cliente y el restaurante.</p>

<h2>Si eres un restaurante</h2>
<ul>
<li>Eres responsable de tus precios, de lo que ofreces, de la calidad, de la entrega y de cumplir la ley que te aplique.</li>
<li>El WhatsApp que registras debe ser tuyo. Los pedidos llegan a ese número.</li>
<li>Las fotos y textos que subes deben ser tuyos o tener permiso para usarlos.</li>
<li>No uses Waada para vender cosas prohibidas ni para engañar a tus clientes.</li>
</ul>

<h2>Planes y precios</h2>
<ul>
<li><b>Gratis:</b> 30 pedidos al mes, que se renuevan el día 1, con la posibilidad de ganar pedidos extra completando tu perfil.</li>
<li><b>Pro:</b> $9 al mes, con pedidos sin límite y reportes completos. Se activa tras confirmar tu pago.</li>
</ul>
<p>Si pasas el límite gratuito, tus clientes siguen enviando sus pedidos a tu WhatsApp; lo que se oculta es el detalle dentro del panel hasta que actives Pro. Si cambiamos los precios, te avisamos antes de cobrarte.</p>

<h2>Si pides comida</h2>
<p>Revisa tu pedido antes de enviarlo por WhatsApp. Cualquier cambio, retraso o reclamo lo resuelves con el restaurante.</p>

<h2>Disponibilidad y responsabilidad</h2>
<p>Hacemos lo posible por que Waada funcione siempre, pero puede haber interrupciones. Se ofrece «tal cual». No somos responsables de ventas perdidas por una caída ni de problemas entre el restaurante y sus clientes, salvo lo que la ley no permita excluir.</p>

<h2>Suspensión</h2>
<p>Podemos suspender una cuenta que incumpla estas reglas o ponga en riesgo a otros. Tú puedes dejar de usar Waada cuando quieras y pedirnos borrar tus datos.</p>

<h2>Cambios y ley aplicable</h2>
<p>Podemos actualizar estos términos y publicaremos la nueva fecha aquí. Se rigen por las leyes de Ecuador. ${contacto}</p>
`;

export const privacidadHtml = () => page("Política de privacidad", "Qué datos usa Waada, para qué y cómo ejercer tus derechos.", PRIVACIDAD);
export const terminosHtml = () => page("Términos de uso", "Las reglas para usar Waada, para restaurantes y comensales.", TERMINOS);
