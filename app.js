const FACCIONES = [
  { id: 'vincent', fondo: 'rojo', color: '#e0432c', nombre: 'Ejército Rojo', corto: 'Ejército Rojo', lema: 'Pocos, caros y disciplinados', texto: 'La élite de vapor pelea en formación y manda sobre el terreno.', rasgos: ['Disciplina en formación', 'Extractores de Ryzin', 'Bengalas'] },
  { id: 'horah', fondo: 'skedii', color: '#6fd23f', nombre: 'Skedii', corto: 'Skedii', lema: 'La selva pelea contigo', texto: 'Una horda barata y numerosa que golpea desde donde no la esperas.', rasgos: ['Emboscadas', 'Minas', 'Velos de esporas'] },
  { id: 'euila', fondo: 'thatrax', color: '#a95cf0', nombre: "Tha'trax", corto: "Tha'trax", lema: 'El enjambre no deja sobras', texto: 'Pocas unidades, muy fuertes, y solo cuerpo a cuerpo.', rasgos: ['Marcan con ácido', 'Saltan sobre la presa', 'Devoran a los caídos'] },
  { id: 'evathy', fondo: 'famigor', color: '#2fc9dc', nombre: 'Famigor', corto: 'Famigor', lema: 'Quema Ryzin, paga el precio', texto: 'Las brujas queman sus dosis para potenciar cada acción. Si queman demasiado, se cristalizan.', rasgos: ['Tiradoras frágiles', 'Una cazadora rápida', 'El Concejo aguanta'] },
  { id: 'stewmart', fondo: 'mancha', color: '#eba72e', nombre: 'La Mancha Negra', corto: 'Mancha Negra', lema: 'Lo tuyo es botín', texto: 'Piratas del aire: muchos, baratos y con pólvora de sobra.', rasgos: ['Roban a sus rivales', 'Gólem de roca', 'Un velero que vuela'] },
];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const zona = $('.facciones'), escenarios = $('.escenarios'), selector = $('.selector'), campeon = $('.campeon'), ficha = $('.ficha');
let actual = -1;

function elegir(i) {
  if (i === actual) return;
  actual = i;
  const f = FACCIONES[i];
  zona.style.setProperty('--f', f.color);
  [...escenarios.children].forEach((e, k) => e.classList.toggle('activo', k === i));
  [...selector.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  campeon.src = `media/pose-${f.id}.webp`; campeon.alt = `Héroe de ${f.nombre}`;
  ficha.querySelector('.emblema').src = `media/icono-${f.fondo}.webp`;
  ficha.querySelector('h2 span').textContent = f.nombre;
  ficha.querySelector('.lema').textContent = f.lema;
  ficha.querySelector('.texto').textContent = f.texto;
  ficha.querySelector('ul').replaceChildren(...f.rasgos.map(r => Object.assign(document.createElement('li'), { textContent: r })));
  if (window.gsap && !quieto) {
    gsap.fromTo(campeon, { x: 90, opacity: 0, filter: 'brightness(3)' }, { x: 0, opacity: 1, filter: 'brightness(1)', duration: .55, ease: 'power3.out', clearProps: 'filter', overwrite: true });
    gsap.fromTo(ficha.children, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power3.out', overwrite: true });
  }
}
FACCIONES.forEach((f, i) => {
  const fondo = document.createElement('div'); fondo.style.backgroundImage = `url(media/${f.fondo}.jpg)`; escenarios.append(fondo);
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: f.corto });
  b.prepend(Object.assign(new Image(), { src: `media/icono-${f.fondo}.webp`, alt: '' }));
  b.setAttribute('role', 'tab'); b.addEventListener('click', () => elegir(i)); selector.append(b);
});
selector.addEventListener('keydown', e => {
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!paso) return;
  elegir((actual + paso + FACCIONES.length) % FACCIONES.length); selector.children[actual].focus();
});
elegir(0);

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
  gsap.from('.batalla figure img', { rotateX: 22, scale: .86, ease: 'none', scrollTrigger: { trigger: '.batalla figure', start: 'top bottom', end: 'center 55%', scrub: true } });

  // El cursor mueve la tropa en capas.
  const capas = [...document.querySelectorAll('.h')].map(el => [gsap.quickTo(el, 'x', { duration: .8, ease: 'power3' }), +el.dataset.depth]);
  $('.hero').addEventListener('pointermove', e => { if (!escritorio || e.pointerType !== 'mouse') return; const d = e.clientX / innerWidth - .5; capas.forEach(([mover, p]) => mover(-d * p * 2)); });

}

// Carrusel de facciones: flechas a los lados y deslizar con el dedo.
const mover = paso => elegir((actual + paso + FACCIONES.length) % FACCIONES.length);
$('.previa').addEventListener('click', () => mover(-1));
$('.siguiente').addEventListener('click', () => mover(1));
let toque = null;
zona.addEventListener('touchstart', e => { toque = e.touches[0]; }, { passive: true });
zona.addEventListener('touchend', e => {
  const fin = e.changedTouches[0], dx = fin.clientX - toque.clientX;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(fin.clientY - toque.clientY)) mover(dx < 0 ? 1 : -1);
}, { passive: true });

// La barra es transparente sobre la portada y se vuelve sólida al bajar.
const barra = $('.barra'), sombrear = () => barra.classList.toggle('solida', scrollY > 40);
addEventListener('scroll', sombrear, { passive: true }); sombrear();

const fondo = $('.fondo-partida');
if (!quieto) new IntersectionObserver(([e]) => e.isIntersecting ? fondo.play().catch(() => {}) : fondo.pause()).observe($('.amigo'));

// La invasión: cada verso que llega al centro cambia la ilustración de fondo.
const cuadros = [...document.querySelectorAll('.lienzo img')], versos = [...document.querySelectorAll('.verso')];
const escena = i => cuadros.forEach((c, k) => c.classList.toggle('activo', k === i));
const ojo = new IntersectionObserver(es => es.forEach(e => {
  e.target.classList.toggle('activo', e.isIntersecting);
  if (e.isIntersecting) escena(versos.indexOf(e.target));
}), { rootMargin: '-45% 0px -45% 0px' });
versos.forEach(v => ojo.observe(v)); escena(0);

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
