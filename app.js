const FACCIONES = [
  { id: 'vincent', fondo: 'rojo', color: '#e0432c', nombre: 'Ejército Rojo', corto: 'Ejército Rojo', lema: 'Pocos, caros y disciplinados', texto: 'La élite de vapor pelea en formación y manda sobre el terreno.', rasgos: ['Disciplina en formación', 'Extractores de Ryzin', 'Bengalas'] },
  { id: 'horah', fondo: 'skedii', color: '#6fd23f', nombre: 'Skedii', corto: 'Skedii', lema: 'La selva pelea contigo', texto: 'Una horda barata y numerosa que golpea desde donde no la esperas.', rasgos: ['Emboscadas', 'Minas', 'Velos de esporas'] },
  { id: 'euila', fondo: 'thatrax', color: '#a95cf0', nombre: "Tha'trax", corto: "Tha'trax", lema: 'El enjambre no deja sobras', texto: 'Pocas unidades, muy fuertes, y solo cuerpo a cuerpo.', rasgos: ['Marcan con ácido', 'Saltan sobre la presa', 'Devoran a los caídos'] },
  { id: 'evathy', fondo: 'famigor', color: '#2fc9dc', nombre: 'Famigor', corto: 'Famigor', lema: 'Quema Ryzin, paga el precio', texto: 'Las brujas queman sus dosis para potenciar cada acción. Si queman demasiado, se cristalizan.', rasgos: ['Tiradoras frágiles', 'Una cazadora rápida', 'El Concejo aguanta'] },
  { id: 'stewmart', fondo: 'mancha', color: '#eba72e', nombre: 'La Mancha Negra', corto: 'Mancha Negra', lema: 'Lo tuyo es botín', texto: 'Piratas del aire: muchos, baratos y con pólvora de sobra.', rasgos: ['Roban a sus rivales', 'Gólem de roca', 'Un velero que vuela'] },
];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const crear = (tag, props) => Object.assign(document.createElement(tag), props);

// Pantalla del juego: cada pestaña cambia lo que se ve.
const TOMAS = [
  ['Partida', null, 'Turnos sobre un tablero vivo: muévete, cúbrete y pelea por los puntos.'],
  ['HUD nuevo', 'hud-4', 'Retrato, órdenes, especiales y escuadra en una sola consola de latón.'],
  ['Apunta', 'apuntar', 'Antes de disparar ves la línea de tiro y la probabilidad de acertar.'],
  ['Despliega', 'despliegue', 'Coloca tu ejército antes de la primera ronda.'],
  ['Famigor', 'hud-2', 'Las brujas y el Caldero Andante.'],
  ['Mancha Negra', 'hud-3', 'Piratas, gólems y un velero que vuela.'],
  ['Skedii', 'hud-5', 'Exploradores, guerrilleros y la selva.'],
];
const toma = $('.toma'), clip = $('.toma-video'), pestanas = $('.pestanas');
let visible = false;
const mostrar = i => {
  const [, img, detalle] = TOMAS[i];
  clip.hidden = !!img; toma.hidden = !img; $('.detalle').textContent = detalle;
  if (img) { clip.pause(); toma.src = `media/juego/${img}.jpg`; toma.alt = detalle; } else if (visible && !quieto) clip.play().catch(() => {});
  [...pestanas.children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
};
TOMAS.forEach(([nombre], i) => { const b = crear('button', { type: 'button', textContent: nombre }); b.setAttribute('role', 'tab'); b.onclick = () => mostrar(i); pestanas.append(b); });
clip.controls = quieto;
mostrar(0);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !clip.hidden && !quieto) clip.play().catch(() => {}); else clip.pause(); }).observe($('.monitor'));

// Selección de ejército: facción, unidad y su modelo, que gira.
const zona = $('.ejercito'), selector = $('.selector'), plantel = $('.plantel'), modelo = $('.modelo');
let vista = 0, quietoHasta = 0;
const girar = v => { vista = ((v % 24) + 24) % 24; modelo.style.backgroundPosition = `${(vista % 6) * 20}% ${Math.floor(vista / 6) * 100 / 3}%`; };
function unidad(u) {
  modelo.style.backgroundImage = `url(media/unidades/${u.id}.webp)`; modelo.setAttribute('aria-label', `Modelo 3D de ${u.nombre}`); girar(0);
  modelo.classList.remove('entra'); void modelo.offsetWidth; modelo.classList.add('entra');
  $('.unidad h4').textContent = u.nombre; $('.coste').textContent = `${u.coste} puntos de ejército`; $('.arma').textContent = u.arma || '';
  $('.unidad dl').replaceChildren(...[['Vida', u.vida, 30], ['Armadura', u.armadura, 4], ['Puntería', u.punteria, 100], ['Movimiento', u.movimiento, 8]].flatMap(([n, v, max]) => {
    const barra = crear('dd', { className: 'barrita' }); barra.append(crear('i', { style: `width:${Math.min(100, v / max * 100)}%` }));
    return [crear('dt', { textContent: n }), barra, crear('dd', { textContent: n === 'Puntería' ? v + '%' : v })];
  }));
  [...plantel.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === u.id));
}
function faccion(i) {
  const f = FACCIONES[i];
  zona.style.setProperty('--f', f.color);
  [...selector.children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
  $('.escenario').src = `media/${f.fondo}.jpg`; $('.emblema').src = `media/icono-${f.fondo}.webp`;
  $('.ficha h3 span').textContent = f.nombre; $('.lema').textContent = f.lema; $('.texto').textContent = f.texto;
  const lista = UNIDADES[f.nombre];
  plantel.replaceChildren(...lista.map(u => {
    const b = crear('button', { type: 'button', onclick: () => unidad(u) }); b.dataset.id = u.id;
    b.append(crear('img', { src: `media/unidades/${u.id}-mini.webp`, alt: '', loading: 'lazy' }), u.nombre); return b;
  }));
  unidad(lista.find(u => u.id === f.id) || lista[0]);
}
FACCIONES.forEach((f, i) => {
  const b = crear('button', { type: 'button', textContent: f.corto, onclick: () => faccion(i) });
  b.prepend(crear('img', { src: `media/icono-${f.fondo}.webp`, alt: '' })); b.setAttribute('role', 'tab'); selector.append(b);
});
faccion(0);
let desde = null;
modelo.addEventListener('pointerdown', e => { desde = [e.clientX, vista]; modelo.setPointerCapture(e.pointerId); });
modelo.addEventListener('pointermove', e => { if (desde) girar(desde[1] + Math.round((e.clientX - desde[0]) / 14)); });
['pointerup', 'pointercancel'].forEach(n => modelo.addEventListener(n, () => { desde = null; quietoHasta = Date.now() + 3000; }));
modelo.addEventListener('keydown', e => { const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (p) { e.preventDefault(); girar(vista + p); quietoHasta = Date.now() + 3000; } });
if (!quieto) setInterval(() => { if (!desde && Date.now() > quietoHasta) girar(vista + 1); }, 160);

// La invasión avanza sola; los puntos saltan a una escena.
const cuadros = [...document.querySelectorAll('.cuadros figure')], puntos = $('.puntos');
let escena = 0, reloj;
const ver = i => { escena = i; cuadros.forEach((c, k) => c.classList.toggle('activo', k === i)); [...puntos.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); };
const andar = () => { clearInterval(reloj); if (!quieto) reloj = setInterval(() => ver((escena + 1) % cuadros.length), 4000); };
cuadros.forEach((_, i) => { const b = crear('button', { type: 'button', onclick: () => { ver(i); andar(); } }); b.setAttribute('aria-label', `Escena ${i + 1}`); puntos.append(b); });
ver(0); andar();

// Sin versión publicada el enlace daría error: el botón lo dice en su lugar.
const botones = [...document.querySelectorAll('[data-dl]')];
const poner = (texto, info, href) => botones.forEach(b => {
  b.querySelector('span').textContent = texto; b.querySelector('small').textContent = info;
  if (href) b.href = href; else { b.removeAttribute('href'); b.setAttribute('aria-disabled', 'true'); }
});
fetch('https://api.github.com/repos/Fuego-Games/carthus-releases/releases/latest').then(async r => {
  if (r.status === 404) return poner('Muy pronto', 'La alpha aún no está publicada');
  if (!r.ok) return;
  const v = await r.json();
  const mac = v.assets.find(a => a.name === 'Carthus-mac.zip'), win = v.assets.find(a => a.name === 'Carthus-windows.zip');
  const nombre = f => f === win ? 'Windows' : 'Mac', megas = f => Math.round(f.size / 1048576);
  const file = win && navigator.userAgent.includes('Windows') ? win : mac;
  const otro = file === win ? mac : win;
  if (file) poner('Jugar gratis', `Alpha ${v.tag_name.slice(1)} para ${nombre(file)}, ${megas(file)} MB`, file.browser_download_url);
  // El segundo enlace solo aparece si esa versión trae el otro sistema.
  document.querySelectorAll('.otra').forEach(a => {
    a.hidden = !otro; if (otro) { a.href = otro.browser_download_url; a.textContent = `También para ${nombre(otro)}, ${megas(otro)} MB`; }
  });
}).catch(() => {});

if (window.gsap && !quieto) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.titulo img', { yPercent: 35, opacity: 0, duration: 1.2 })
    .from('.h', { y: 220, opacity: 0, duration: 1, stagger: { each: .09, from: 'center' } }, '-=.8')
    .from('.hero-pie > *', { y: 40, opacity: 0, duration: .7, stagger: .1 }, '-=.5');
  const salida = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.titulo', { yPercent: -12, ease: 'none', scrollTrigger: salida });   // sube: bajarlo taparía a la tropa
  // Agrandar y seguir al cursor saca de la pantalla a los héroes de los lados en un teléfono.
  const escritorio = matchMedia('(min-width: 821px)').matches;
  if (escritorio) gsap.to('.tropa', { yPercent: 4, ease: 'none', scrollTrigger: salida });
  // El cursor mueve la tropa en capas.
  const capas = [...document.querySelectorAll('.h')].map(el => [gsap.quickTo(el, 'x', { duration: .8, ease: 'power3' }), +el.dataset.depth]);
  $('.hero').addEventListener('pointermove', e => { if (!escritorio || e.pointerType !== 'mouse') return; const d = e.clientX / innerWidth - .5; capas.forEach(([mover, p]) => mover(-d * p * 2)); });

}

// La barra es transparente sobre la portada y se vuelve sólida al bajar.
const barra = $('.barra'), sombrear = () => barra.classList.toggle('solida', scrollY > 40);
addEventListener('scroll', sombrear, { passive: true }); sombrear();

// Sala de videos: nada se descarga hasta que alguien pulsa.
const pantalla = $('.pantalla'), cine = $('.cine'), grande = cine.querySelector('video');
document.querySelectorAll('[data-sala]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-sala]').forEach(o => o.setAttribute('aria-pressed', o === b));
  pantalla.poster = `media/promo/${b.dataset.sala}.webp`; pantalla.src = `media/promo/${b.dataset.sala}.mp4`;
  pantalla.play().catch(() => {});
}));
document.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => {
  pantalla.pause(); $('.hero-video').pause();
  grande.src = `media/promo/${b.dataset.video}.mp4`; cine.showModal(); grande.play().catch(() => {});
}));
cine.addEventListener('close', () => { grande.pause(); grande.removeAttribute('src'); grande.load(); if (!quieto) $('.hero-video').play().catch(() => {}); });
cine.addEventListener('click', e => { if (e.target === cine) cine.close(); });
