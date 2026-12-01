import logoSvg from "../../web/public/logo.svg";

/**
 * Landing de waadafood.com (la raíz). HTML puro con CSS incrustado: sin JavaScript, sin fuentes ni scripts de
 * terceros, pensada primero para el celular. El logo es el mismo archivo del panel (web/public/logo.svg).
 */
const APP = "https://app.waadafood.com";

// Se limpia el SVG exportado de Illustrator (cabecera XML y comentarios) y se le da un nombre accesible.
export const LOGO = logoSvg
    .replace(/<\?xml[^>]*\?>/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace("<svg ", '<svg class="logo" role="img" aria-label="Waada" ');

const CSS = `
@font-face{font-family:"Bricolage";src:url(/fonts/bricolage-700-v1.woff2) format("woff2");font-weight:700;font-display:swap}
*{box-sizing:border-box;margin:0}
:root{--f:Bricolage,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--g:#059460;--gd:#046f49;--o:#FF9300;--ink:#1a1412;--mut:#6b625a;--soft:#f3faf6;--line:#e8e2d8}
html{scroll-behavior:smooth}
body{padding-bottom:calc(0px + env(safe-area-inset-bottom));font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#fff;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:560px;margin:auto;padding:0 20px}
.logo{display:block;height:22px;width:auto}
header{position:sticky;top:0;z-index:20;pointer-events:none;padding:calc(14px + env(safe-area-inset-top)) 0 14px}
header a{pointer-events:auto}
header .wrap{position:relative;display:flex;align-items:center;justify-content:center}
header .wrap a{background:#fff;border:1px solid var(--line);border-radius:99px;padding:9px 20px;box-shadow:0 8px 24px -10px rgba(26,20,18,.25)}
header .logo{height:20px}
.have{text-align:center;padding:14px 0 6px;font-size:15px;color:var(--mut)}
.have a{color:var(--g);font-weight:600;padding:10px 4px;white-space:nowrap}
.btn{display:flex;align-items:center;justify-content:center;min-height:56px;padding:0 22px;border-radius:16px;font-weight:600;font-size:18px;text-decoration:none;text-align:center}
.btn.p{background:var(--g);color:#fff;box-shadow:0 4px 0 var(--gd)}
.btn.p:active{transform:translateY(3px);box-shadow:0 1px 0 var(--gd)}
.btn.s{background:#fff;border:2px solid var(--line);color:var(--ink)}
.hero{padding:18px 0 40px;text-align:center;background:radial-gradient(120% 55% at 50% 62%,rgba(255,147,0,.16),rgba(255,147,0,0) 70%)}
h1,h2,.sc .t,.card b,.scr h3,.btn{font-family:var(--f)}
h1{font-size:clamp(26px,7.4vw,34px);line-height:1.1;font-weight:700;letter-spacing:-.015em}
h1 em{font-style:normal;color:var(--g)}
.free{font-weight:600;color:var(--g)}
.eyebrow{display:inline-block;margin:0 0 14px;padding:7px 14px;border-radius:99px;background:#fff3e0;color:#9a5a00;font-size:14px;font-weight:600;line-height:1.25}
h1,.lead{text-wrap:balance}
.lead{margin:14px auto 0;max-width:30em;font-size:18px;line-height:1.45;color:var(--mut)}
.cta{display:flex;flex-direction:column;gap:12px}
.note{margin-top:12px;font-size:14px;color:var(--mut);text-align:center}
.stage{position:relative;margin:30px auto 0;transform:rotate(-1.5deg);will-change:transform;width:min(300px,78vw)}
.phone{width:100%;aspect-ratio:236/452;border-radius:46px;background:var(--ink);padding:12px;box-shadow:0 40px 70px -24px rgba(26,20,18,.5),inset 0 0 0 2px rgba(255,255,255,.08)}
.scr{height:100%;border-radius:36px;background:var(--o);color:#fff;display:flex;flex-direction:column;padding:20px;position:relative;overflow:hidden}
.pill{align-self:center;display:inline-flex;align-items:center;gap:7px;background:var(--ink);color:#fff;border-radius:99px;padding:7px 14px;font-size:14px;font-weight:700}
.live{width:7px;height:7px;border-radius:50%;background:#34d399}
.scr .grow{flex:1;display:flex;align-items:center;justify-content:center}
.bigemo{font-size:120px;line-height:1;filter:drop-shadow(0 10px 14px rgba(0,0,0,.25))}
.scr h3{font-size:30px;line-height:1.02;font-weight:700;letter-spacing:-.01em;overflow-wrap:anywhere}
.scr p{margin:6px 0 16px;font-size:16px;opacity:.95}
.scr .go{background:#F4B400;color:var(--ink);text-align:center;font-weight:600;border-radius:14px;padding:16px 0;font-size:17px;box-shadow:0 3px 0 #b88700}
.scr .more{margin-top:10px;text-align:center;font-size:12px;opacity:.85}
.chip{position:absolute;right:-26px;top:96px;display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:10px 14px 10px 10px;box-shadow:0 14px 30px -8px rgba(26,20,18,.35);isolation:isolate;font-size:13px;line-height:1.25}
.chip:before,.chip:after{content:"";position:absolute;left:14px;right:14px;bottom:-9px;height:20px;border-radius:0 0 16px 16px;background:#fff;box-shadow:0 8px 14px -8px rgba(26,20,18,.3);z-index:-1}
.chip:after{left:28px;right:28px;bottom:-17px;opacity:.55}
.chip i{width:34px;height:34px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700}
.chip b{display:block;font-size:13px}
.chip span{color:var(--mut);font-size:12px}
section{padding:44px 0}
section.soft{background:var(--soft);padding:52px 0 56px}
h2{font-size:clamp(26px,7vw,34px);line-height:1.1;font-weight:700;letter-spacing:-.015em;margin-bottom:22px}
.sec-h{text-align:center;margin-bottom:34px}
.sec-h h2{margin-bottom:6px}
.sec-h p{color:var(--mut);font-size:17px}
.stack{list-style:none;padding:0}
.sc{position:sticky;top:calc(84px + var(--i)*14px);margin-bottom:20px;border-radius:30px;padding:24px 24px 28px;min-height:min(400px,62vh);display:flex;flex-direction:column;gap:18px;color:#fff;box-shadow:0 -14px 30px -16px rgba(26,20,18,.35)}
.sc1{background:var(--g)}.sc2{background:var(--o)}.sc3{background:#4a2c1c}
.sc .n{display:block;font:700 92px/.85 var(--f);letter-spacing:-.04em;opacity:.95}
.sc .t{display:block;font-size:30px;line-height:1.08;letter-spacing:-.015em;margin-top:6px}
.sc p{margin-top:8px;font-size:17px;line-height:1.45;opacity:.93;max-width:30em}
.sc .ill{margin-top:auto}
.sc .ill-link{align-self:stretch}
.ill-link{display:flex;width:100%;flex-direction:column;align-items:center;gap:12px;background:#fff;color:var(--ink);border-radius:22px;padding:14px 16px 16px;box-shadow:0 16px 30px -18px rgba(0,0,0,.55)}
.ill-link .qr{display:block}
.ill-link .lk{display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:500;color:var(--mut)}
.ill-link .lk b{display:inline;font-size:14px;font-weight:600;letter-spacing:0;color:var(--g)}
.ill-wa{display:flex;flex-direction:column;gap:8px;width:100%}
.ill{margin-top:14px;pointer-events:none}
.ill-menu{display:block;background:#fff;color:var(--ink);border-radius:18px;padding:4px 14px;width:100%;box-shadow:0 14px 28px -18px rgba(0,0,0,.5)}
.ill-menu .r{display:flex;align-items:center;gap:12px;padding:10px 0}
.ill-menu .r+.r{border-top:1px solid var(--line)}
.ill-menu .th{flex:none;width:42px;height:42px;border-radius:12px;background:#fff3e0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:24px;line-height:1}
.ill-menu .r span{flex:1;min-width:0;text-align:left}
.ill-menu .r span b{display:block;font-size:15px;font-weight:600;letter-spacing:0;margin:0;line-height:1.2;color:var(--ink)}
.ill-menu .r small{display:block;font-size:12px;color:var(--mut)}
.ill-menu .r em{font-style:normal;font-weight:600;font-size:15px;color:var(--g)}
.ill-wa .bub{display:block;width:100%;text-align:left;background:#fff;border-radius:4px 16px 16px 16px;padding:12px 16px 13px;box-shadow:0 12px 24px -18px rgba(26,20,18,.45)}
.ill-wa .bub.out{align-self:flex-end;width:88%;background:#d9fdd3;border-radius:16px 4px 16px 16px;display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
.ill-wa .bub.out span{font-size:14px;color:#1f3a2c}
.ill-wa .bub.out i{flex:none;font-style:normal;font-size:12px;letter-spacing:-.15em;color:#53bdeb;font-weight:700}
.ill-wa .bh{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.ill-wa .bh i{flex:none;width:28px;height:28px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center}
.ill-wa .bub .bh b{margin:0}
.ill-wa .bub b{display:block;font-size:13px;font-weight:600;letter-spacing:0;color:#075e54;margin-bottom:3px}
.ill-wa .bub span{display:block;font-size:13px;color:#2b3a33;line-height:1.4}
.ill-wa .bub .loc:before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:#25D366}
.ill-wa .bub .loc{display:flex;align-items:center;gap:6px;color:#075e54;font-weight:600;margin-top:2px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.card{background:#fff;border-radius:24px;padding:20px 18px 22px;box-shadow:0 1px 0 rgba(26,20,18,.04),0 18px 32px -22px rgba(5,100,64,.35)}
.card b{font-weight:600;display:block;font-size:17px;margin-bottom:6px;line-height:1.2;letter-spacing:-.005em}
.card span{font-size:15px;color:var(--mut);line-height:1.4;display:block}
.dot{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:#fff3e0;font-style:normal;font-size:26px;line-height:1;margin-bottom:16px}
section.demo{padding:56px 0 56px;background:linear-gradient(165deg,#07a06a,#046f49);color:#fff;text-align:center}
.end .em{display:block;font-size:56px;line-height:1;margin-bottom:18px;filter:drop-shadow(0 8px 12px rgba(0,0,0,.25))}
.plans{display:grid;gap:14px;text-align:left}
.plan{background:#fff;color:var(--ink);border-radius:26px;padding:22px 22px 24px;box-shadow:0 22px 40px -26px rgba(0,0,0,.55)}
.plan.pro{background:var(--o);color:#fff}
.plan .tag{display:inline-block;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:5px 12px;border-radius:99px;background:#e8f6ef;color:var(--gd)}
.plan.pro .tag{background:rgba(255,255,255,.22);color:#fff}
.plan .pr{display:flex;align-items:baseline;gap:10px;margin:14px 0 6px}
.plan .pr b{font:700 56px/1 var(--f);letter-spacing:-.03em}
.plan .pr small{font-size:15px;opacity:.75}
.plan .pd{margin:0 0 16px;font-size:16px;line-height:1.4;opacity:.85}
.plan ul{list-style:none;padding:0;display:grid;gap:9px}
.plan li{display:flex;align-items:center;gap:10px;font-size:16px}
.plan li svg{flex:none;color:var(--g)}
.plan.pro li svg{color:#fff}
.fine{margin:14px 0 0;font-size:13px;opacity:.8}
.demo .sec-h p{color:#fff;opacity:.9}
.plan-cta{margin-top:22px;min-height:50px;border-radius:99px;font-size:16px;gap:10px;box-shadow:0 8px 18px -8px rgba(5,148,96,.6),0 2px 0 var(--gd)}
.plan-cta svg{width:18px;height:18px}
.plan-cta:active{transform:scale(.97)}
section.end{background:#fff;color:var(--ink);text-align:center;padding:56px 0 60px}
.end .demo-box{margin:0;padding:0;border:0}
.btn.o{display:inline-flex;gap:10px;background:var(--o);color:#fff;min-height:50px;padding:0 22px 0 26px;border-radius:99px;font-size:16px;box-shadow:0 10px 22px -8px rgba(0,0,0,.5)}
.btn.o svg{width:18px;height:18px}
.btn.o:active{transform:scale(.97)}
.demo-box h3{font:700 clamp(24px,6.4vw,30px)/1.1 var(--f);letter-spacing:-.015em;margin-bottom:12px}
.demo-box p{color:var(--mut);margin:0 auto 26px;max-width:26em;font-size:17px}
.btn.w{display:inline-flex;gap:10px;background:#fff;color:var(--gd);min-height:50px;padding:0 22px 0 26px;border-radius:99px;font-size:16px;box-shadow:0 8px 18px -8px rgba(0,0,0,.4)}
.btn.w svg{width:18px;height:18px}
.btn.w:active{transform:scale(.97)}
footer{background:#fff;padding:26px 0 calc(96px + env(safe-area-inset-bottom))}
footer .wrap{display:flex;flex-direction:column;align-items:center;gap:12px}
.legal{display:flex;gap:18px;font-size:13px;color:var(--mut)}
.legal a{color:inherit;padding:6px 2px}
footer .logo{display:block;height:16px;opacity:.9}
.fab{position:fixed;left:0;right:0;bottom:0;z-index:9;display:flex;justify-content:center;padding:0 20px calc(16px + env(safe-area-inset-bottom));pointer-events:none}
.fab .btn{pointer-events:auto;min-height:48px;padding:0 20px 0 24px;gap:10px;border-radius:99px;font-size:16px;box-shadow:0 10px 24px -6px rgba(5,148,96,.6),0 2px 0 var(--gd)}
.fab .btn:active{transform:scale(.97)}
.cta-d{display:none}
.fab .bt{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}
.fab .bt small{font-size:12px;font-weight:500;opacity:.88;margin-top:2px}
.free-n{display:block;margin-top:10px;font-size:14px;color:var(--mut)}
.cta-d svg,.fab svg{width:18px;height:18px;flex:none}
@supports (animation-timeline:scroll()){
@keyframes straighten{from{transform:rotate(-1.5deg)}to{transform:rotate(0)}}
@keyframes chipup{from{transform:translateY(0) scale(1)}to{transform:translateY(-8px) scale(1.05)}}
@keyframes edge1{to{bottom:-16px;left:8px;right:8px}}
@keyframes edge2{to{bottom:-30px;left:18px;right:18px;opacity:.85}}
.stage,.chip,.chip:before,.chip:after{animation-timing-function:ease-out;animation-fill-mode:both;animation-timeline:scroll(root);animation-range:0 280px}
.stage{animation-name:straighten}
.chip{animation-name:chipup}
.chip:before{animation-name:edge1}
.chip:after{animation-name:edge2}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes bob{50%{transform:translateY(-7px)}}
.sec-h,.card,.plan,.demo-box{animation:rise linear both;animation-timeline:view();animation-range:entry 4% entry 52%}
.card:nth-child(2),.plan.pro{animation-range:entry 10% entry 58%}
.card:nth-child(3){animation-range:entry 16% entry 64%}
.card:nth-child(4){animation-range:entry 22% entry 70%}
.end .em{animation:bob 3.2s ease-in-out infinite}
}
@media(prefers-reduced-motion:reduce){.stage,.chip,.chip:before,.chip:after,.sec-h,.card,.plan,.demo-box,.em{animation:none!important}}
@media(min-width:880px){
header{padding-top:22px}
.fab{display:none}
footer{padding-bottom:26px}
h1{font-size:clamp(40px,4vw,52px)}
.lead{font-size:20px;margin-left:0}
body{padding-bottom:0}
.cta-d{display:block;margin-top:26px}
.cta-d .btn{display:inline-flex;min-height:54px;padding:0 24px 0 28px;gap:10px;border-radius:99px;font-size:17px;box-shadow:0 10px 24px -6px rgba(5,148,96,.55),0 2px 0 var(--gd)}
.hero{text-align:left}
header .logo{height:24px}
.wrap{max-width:1040px}
.hero .wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.hero{padding:56px 0 72px}
.stage{margin:0 auto}
.cta{flex-direction:row}
.cta .btn{min-width:220px}
.grid{grid-template-columns:repeat(4,1fr)}
.sec-h h2{font-size:40px}
.plans{grid-template-columns:1fr 1fr;max-width:760px;margin:0 auto;gap:20px}
.plan{padding:28px 30px 32px}
.stack{max-width:880px;margin:0 auto}
.sc{top:calc(100px + var(--i)*22px);flex-direction:row;align-items:center;gap:48px;padding:44px 52px;min-height:360px}
.sc>div:first-child{flex:1.1}
.sc .ill{flex:.9;margin:0}
.sc .ill:not(.ill-menu):not(.ill-wa){display:flex;justify-content:center}
.sc .ill-link{align-self:center}
.sc .ill-menu{margin:0}
.sc .n{font-size:120px}
.sc .t{font-size:36px}
}
`;

export const FAVICON = "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%2716%27 fill=%27%23059460%27/%3E%3Ccircle cx=%2716%27 cy=%2716%27 r=%276%27 fill=%27%23FF9300%27/%3E%3C/svg%3E";

export function landingHtml(): string {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Waada · Recibe pedidos en tu WhatsApp</title>
<meta name="description" content="Una pantalla de compra simple para tu restaurante. Tus clientes piden en pocos toques y el pedido te llega a tu WhatsApp, con su ubicación.">
<meta property="og:title" content="Waada · Recibe pedidos en tu WhatsApp">
<meta property="og:description" content="Tus clientes piden en pocos toques y el pedido te llega a tu WhatsApp, con su ubicación.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://waadafood.com/">
<meta property="og:locale" content="es_EC">
<meta property="og:image" content="https://waadafood.com/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://waadafood.com/">
<meta name="theme-color" content="#059460">
<link rel="preload" href="/fonts/bricolage-700-v1.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="${FAVICON}">
<style>${CSS}</style></head><body>

<header><div class="wrap">
  <a href="/" aria-label="Waada, inicio">${LOGO}</a>
</div></header>

<main>
<div class="hero"><div class="wrap">
  <div>
    <p class="eyebrow">Como un Linktree, pero para gente con hambre.</p>
    <h1>Pedidos por WhatsApp, <em>sin pasarte el día contestando mensajes.</em></h1>
    <p class="lead">Regístrate gratis y recibe 30 pedidos al mes sin pagar nada.</p>
    <div class="cta-d"><a class="btn p" href="${APP}/sign-up">Crear mi página gratis <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
  </div>
  <div class="stage" aria-hidden="true">
    <div class="phone"><div class="scr">
      <span class="pill"><i class="live"></i>Tu restaurante</span>
      <div class="grow"><span class="bigemo">🍔</span></div>
      <h3>Hamburguesa doble</h3>
      <p>Desde $5.00</p>
      <div class="go">Lo quiero</div>
      <div class="more">Desliza para ver más</div>
    </div></div>
    <div class="chip"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></i><div><b>Pedido nuevo</b><span>$8.50 · con ubicación</span></div></div>
  </div>
</div></div>

<div class="have"><div class="wrap">
  <span>¿Ya tienes cuenta?</span> <a href="${APP}/sign-in">Iniciar sesión</a>
</div></div>

<section id="como"><div class="wrap">
  <div class="sec-h"><h2>Así de fácil</h2><p>Tres pasos. Sin manual de 40 páginas.</p></div>
  <ol class="stack">
    <li class="sc sc1" style="--i:0"><div><span class="n">1</span><b class="t">Arma tu menú</b><p>Sube fotos y precios. Hasta 5 productos: lo que mejor vendes, no la carta entera.</p></div>
      <div class="ill ill-menu" aria-hidden="true">
        <div class="r"><i class="th">🍔</i><span><b>Hamburguesa doble</b><small>Con papas</small></span><em>$5.00</em></div>
        <div class="r"><i class="th">🍟</i><span><b>Papas fritas</b><small>Porción grande</small></span><em>$2.50</em></div>
      </div></li>
    <li class="sc sc2" style="--i:1"><div><span class="n">2</span><b class="t">Comparte tu link</b><p>Ponlo en tu bio, en tus historias o en un QR pegado en tu local. Sí, la gente escanea.</p></div>
      <div class="ill ill-link" aria-hidden="true"><svg class="qr" viewBox="-2 -2 29 29" width="104" height="104" aria-hidden="true"><rect x="-2" y="-2" width="29" height="29" rx="2.2" fill="#fff"/><path d="M0 0h7v1h-7zM8 0h2v1h-2zM11 0h1v1h-1zM13 0h2v1h-2zM16 0h1v1h-1zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h4v1h-4zM13 1h2v1h-2zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM13 2h4v1h-4zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM12 3h1v1h-1zM14 3h3v1h-3zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h2v1h-2zM12 4h2v1h-2zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM12 5h1v1h-1zM14 5h2v1h-2zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM8 7h3v1h-3zM15 7h1v1h-1zM2 8h1v1h-1zM5 8h2v1h-2zM8 8h1v1h-1zM13 8h2v1h-2zM16 8h5v1h-5zM22 8h3v1h-3zM1 9h2v1h-2zM8 9h3v1h-3zM13 9h5v1h-5zM19 9h4v1h-4zM4 10h1v1h-1zM6 10h1v1h-1zM10 10h3v1h-3zM14 10h11v1h-11zM2 11h4v1h-4zM7 11h1v1h-1zM10 11h6v1h-6zM17 11h2v1h-2zM21 11h1v1h-1zM23 11h1v1h-1zM3 12h4v1h-4zM10 12h2v1h-2zM18 12h1v1h-1zM20 12h5v1h-5zM2 13h1v1h-1zM7 13h5v1h-5zM15 13h1v1h-1zM18 13h1v1h-1zM23 13h2v1h-2zM1 14h1v1h-1zM4 14h3v1h-3zM9 14h3v1h-3zM14 14h1v1h-1zM18 14h1v1h-1zM20 14h2v1h-2zM1 15h1v1h-1zM4 15h2v1h-2zM7 15h2v1h-2zM10 15h3v1h-3zM14 15h2v1h-2zM18 15h1v1h-1zM23 15h2v1h-2zM0 16h2v1h-2zM3 16h2v1h-2zM6 16h1v1h-1zM8 16h1v1h-1zM12 16h1v1h-1zM14 16h7v1h-7zM9 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM20 17h2v1h-2zM0 18h7v1h-7zM9 18h1v1h-1zM13 18h4v1h-4zM18 18h1v1h-1zM20 18h4v1h-4zM0 19h1v1h-1zM6 19h1v1h-1zM10 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM20 19h2v1h-2zM23 19h2v1h-2zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM10 20h2v1h-2zM13 20h8v1h-8zM22 20h1v1h-1zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM8 21h2v1h-2zM12 21h1v1h-1zM16 21h3v1h-3zM20 21h3v1h-3zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM8 22h2v1h-2zM13 22h2v1h-2zM16 22h2v1h-2zM21 22h1v1h-1zM23 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM12 23h2v1h-2zM15 23h7v1h-7zM23 23h1v1h-1zM0 24h7v1h-7zM8 24h5v1h-5zM15 24h2v1h-2zM18 24h1v1h-1zM20 24h2v1h-2zM23 24h1v1h-1z" fill="#2b1810"/></svg><span class="lk"><i class="live"></i>waadafood.com/<b>tu-local</b></span></div></li>
    <li class="sc sc3" style="--i:2"><div><span class="n">3</span><b class="t">Recibe el pedido</b><p>Te llega a tu WhatsApp con lo que pidió y dónde entregarlo. Cero «¿y cuál es tu dirección?».</p></div>
      <div class="ill ill-wa" aria-hidden="true"><div class="bub"><div class="bh"><i><svg viewBox="0 0 24 24" width="18" height="18" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></i><b>Pedido nuevo #4F2A</b></div><span>1 × Hamburguesa doble</span><span>Total $8.50 · efectivo</span><span class="loc">Ubicación enviada</span></div><div class="bub out"><span>¡Listo! Su pedido fue enviado.</span><i>✓✓</i></div></div></li>
  </ol>
</div></section>

<section class="soft"><div class="wrap">
  <div class="sec-h"><h2>Creado para móviles</h2><p>Porque casi nadie pide comida desde una laptop.</p></div>
  <div class="grid">
    <div class="card"><i class="dot">⚡</i><b>Abre al instante</b><span>Carga antes de que tu cliente cambie de opinión.</span></div>
    <div class="card"><i class="dot">📍</i><b>Con ubicación</b><span>Ves en el mapa dónde entregar. Chao «frente al semáforo».</span></div>
    <div class="card"><i class="dot">🔔</i><b>Tu panel en vivo</b><span>Confirma con un toque, incluso con las manos llenas de masa.</span></div>
    <div class="card"><i class="dot">🎨</i><b>Tu marca</b><span>Tu nombre, tu color y tus fotos. Se ve como tú, no como una app cualquiera.</span></div>
  </div>
</div></section>

<section class="end"><div class="wrap">
  <div class="demo-box">
    <span class="em" aria-hidden="true">🍔</span>
    <h3>Pruébalo primero. Nos agradeces después.</h3>
    <p>Pide como tu cliente. Es de mentira: nadie va a cocinar nada.</p>
    <a class="btn o" href="/demo">Probar el demo <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </div>
</div></section>

<section class="demo" id="precio"><div class="wrap">
  <div class="sec-h on"><h2>Cuesta menos que dos hamburguesas</h2><p>Y a diferencia de ellas, esto no se enfría.</p></div>
  <div class="plans">
    <div class="plan">
      <span class="tag">Gratis</span>
      <div class="pr"><b>$0</b><small>al mes (sí, cero)</small></div>
      <p class="pd">Para probar sin miedo ni tarjeta.</p>
      <ul><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>30 pedidos cada mes</li><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Tu página con tu marca</li><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Panel en vivo con mapa</li></ul>
      <a class="btn p plan-cta" href="${APP}/sign-up">Crear mi página gratis <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="plan pro">
      <span class="tag">Pro</span>
      <div class="pr"><b>$9</b><small>al mes</small></div>
      <p class="pd">Para cuando te vaya tan bien que 30 se queden cortos.</p>
      <ul><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Pedidos sin límite</li><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Reportes completos</li><li><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Todo lo del plan gratis</li></ul>
    </div>
  </div>
  <p class="fine">El contador se reinicia el día 1 de cada mes: otra vez 30 pedidos gratis.</p>
</div></section>

</main>

<footer><div class="wrap"><a href="/" aria-label="Waada, inicio">${LOGO}</a><nav class="legal"><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a></nav></div></footer>

<div class="fab"><a class="btn p" href="${APP}/sign-up">Crear mi página gratis <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>

</body></html>`;
}
