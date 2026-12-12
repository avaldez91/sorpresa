(() => {
'use strict';
const $ = s => document.querySelector(s);

/* ---------- Textos desde config.js ---------- */
document.title = `Para ${CONFIG.nombre} ✨`;
document.querySelectorAll('[data-nombre]').forEach(e => e.textContent = CONFIG.nombre);
document.querySelectorAll('[data-texto]').forEach(e => e.textContent = CONFIG.textos[e.dataset.texto]);
const cielo = $('#cielo'), fx = $('#fx'), cc = cielo.getContext('2d'), fc = fx.getContext('2d');
const COLORES = ['#ff7ab8','#e83e9c','#a56bff','#ffd98a','#ffffff','#7fd4ff'];
let W = 0, H = 0, estrellas = [], flotantes = [], particulas = [];
let actual = $('#e1'), ocupado = false, relojes = [];

const azar = (a, b) => a + Math.random() * (b - a);
const elegir = l => l[Math.random() * l.length | 0];
const luego = (fn, ms) => relojes.push(setTimeout(fn, ms));

/* ---------- Lienzos ---------- */
function ajustar() {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  [cielo, fx].forEach(c => { c.width = W * d; c.height = H * d; c.getContext('2d').setTransform(d,0,0,d,0,0); });
  estrellas = Array.from({length: Math.min(150, W * H / 3500 | 0)}, () =>
    ({x: azar(0,W), y: azar(0,H), r: azar(.4,1.7), f: azar(0,6.3), v: azar(.8,2.4)}));
  flotantes = Array.from({length: 16}, () => nuevoFlotante(true));
}
function nuevoFlotante(inicio) {
  return {x: azar(0,W), y: inicio ? azar(0,H) : H + 20, s: azar(4,11), v: azar(.25,.8),
          f: azar(0,6.3), c: elegir(COLORES.slice(0,3)), a: azar(.2,.55)};
}
function corazon(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.6, y - s * .1, x - s * .8, y - s * 1.3, x, y - s * .4);
  c.bezierCurveTo(x + s * .8, y - s * 1.3, x + s * 1.6, y - s * .1, x, y + s * .9);
  c.fill();
}
function destelloEstrella(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
  c.fill();
}

/* ---------- Partículas ---------- */
function explosion(x, y, n = 110, fuerza = 11) {
  for (let i = 0; i < n; i++) {
    const a = azar(0, Math.PI * 2), v = azar(2, fuerza);
    particulas.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, g: .2, roce: .975,
      s: azar(4,9), c: elegir(COLORES), t: elegir(['papel','papel','papel','corazon','brillo']),
      rot: azar(0,6.3), vr: azar(-.25,.25), vida: azar(80,150)});
  }
}
function lluvia(n = 90) {
  for (let i = 0; i < n; i++) {
    particulas.push({x: azar(0,W), y: azar(-H * .7, -10), vx: azar(-1,1), vy: azar(1.5,3.5), g: .02, roce: .995,
      s: azar(5,10), c: elegir(COLORES), t: elegir(['papel','papel','corazon','brillo']),
      rot: azar(0,6.3), vr: azar(-.15,.15), vida: azar(220,340)});
  }
}

let antes = 0;
function cuadro(ms) {
  const k = Math.min((ms - antes) / 16.67 || 1, 3); antes = ms;
  const t = ms / 1000;
  cc.clearRect(0,0,W,H);
  cc.fillStyle = '#fff';
  estrellas.forEach((e, i) => {
    cc.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * e.v + e.f));
    if (i % 17 === 0) destelloEstrella(cc, e.x, e.y, e.r * 4);
    else { cc.beginPath(); cc.arc(e.x, e.y, e.r, 0, 6.3); cc.fill(); }
  });
  flotantes.forEach((h, i) => {
    h.y -= h.v * k;
    cc.globalAlpha = h.a; cc.fillStyle = h.c;
    corazon(cc, h.x + Math.sin(t + h.f) * 14, h.y, h.s);
    if (h.y < -20) flotantes[i] = nuevoFlotante(false);
  });
  cc.globalAlpha = 1;

  fc.clearRect(0,0,W,H);
  particulas = particulas.filter(p => p.vida > 0 && p.y < H + 30);
  particulas.forEach(p => {
    p.vx *= Math.pow(p.roce, k); p.vy = p.vy * Math.pow(p.roce, k) + p.g * k;
    p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; p.vida -= k;
    fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot);
    fc.globalAlpha = Math.max(0, Math.min(1, p.vida / 30)); fc.fillStyle = p.c;
    if (p.t === 'corazon') corazon(fc, 0, 0, p.s);
    else if (p.t === 'brillo') destelloEstrella(fc, 0, 0, p.s * 1.3);
    else fc.fillRect(-p.s / 2, -p.s / 4 * Math.cos(p.rot * 3), p.s, p.s / 2 * Math.cos(p.rot * 3) + 1);
    fc.restore();
  });
  requestAnimationFrame(cuadro);
}

/* ---------- Navegación ---------- */
function flash() {
  const d = $('#destello');
  d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
}
function irA(id) {
  const anterior = actual, nueva = document.getElementById(id);
  ocupado = true;
  anterior.classList.remove('activa'); anterior.classList.add('saliendo');
  $('#fondo').classList.toggle('revelacion', id === 'e6' || id === 'juego' || id === 'e7');
  luego(() => {
    anterior.classList.remove('saliendo');
    nueva.scrollTop = 0; nueva.classList.add('activa'); actual = nueva; ocupado = false;
    if (id === 'e3') explosion(W / 2, H * .35, 40, 7);
    if (id === 'e4') { explosion(0, H * .75, 80, 14); explosion(W, H * .75, 80, 14); lluvia(100); }
    if (id === 'e5') lluvia(30);
  }, 500);
}

function vibrar(p) { if (navigator.vibrate) navigator.vibrate(p); }

const { moneda, globos } = CONFIG.regalo;
const TOTAL = globos.reduce((a, b) => a + b, 0);
let suma = 0, pendientes = 0;

function iniciarJuego() {
  suma = 0; pendientes = globos.length;
  $('#suma').textContent = moneda + '0';
  $('#zonaGlobos').innerHTML = globos.map((v, i) =>
    `<button class="globo" data-valor="${v}" aria-label="Reventar globo ${i + 1}"
      style="--c:${COLORES[i % 3]};animation-delay:-${i * .6}s"><b>+${v}</b></button>`).join('');
  irA('juego');
}

function reventar(globo) {
  const r = globo.getBoundingClientRect();
  globo.classList.add('roto'); globo.disabled = true; vibrar(40);
  explosion(r.left + r.width / 2, r.top + 48, 34, 8);
  suma += Number(globo.dataset.valor); pendientes--;
  const s = $('#suma');
  s.textContent = moneda + suma;
  s.classList.remove('sube'); void s.offsetWidth; s.classList.add('sube');
  if (!pendientes) luego(mostrarFinal, 1500);
}

const musica = $('#musica'), sonido = $('#sonido');
function sonar() {
  musica.volume = .7;
  // Si el archivo no está, la página sigue igual y sin botón
  musica.play().then(() => sonido.hidden = false).catch(() => {});
}
sonido.addEventListener('click', ev => {
  ev.stopPropagation();
  musica.muted = !musica.muted;
  sonido.textContent = musica.muted ? '🔇' : '🔊';
  sonido.setAttribute('aria-label', musica.muted ? 'Activar música' : 'Silenciar música');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) musica.pause();
  else if (!sonido.hidden) sonar();
});

function mostrarFinal() {
  $('#final').innerHTML =
    '<div class="paso corazon-regalo" style="--d:.3s">💝</div>' +
    `<h2 class="paso" style="--d:1.3s">${CONFIG.regalo.titulo}</h2>` +
    `<p class="paso" style="--d:2s">${CONFIG.regalo.detalle}</p>` +
    `<div class="paso monto" style="--d:3s"><span>${moneda}${TOTAL}</span></div>` +
    '<h3 class="paso" style="--d:4s">¡Disfrútalo mucho! 😊✨</h3>' +
    `<a class="btn paso cobrar" style="--d:5s" id="cobrar" href="${CONFIG.regalo.cobrar.enlace}" target="_blank" rel="noopener">${CONFIG.regalo.cobrar.boton}</a>` +
    '<small class="paso" style="--d:5.2s" id="aviso">Se copia un mensaje: toca «Mensaje», pégalo y envíalo 😉</small>' +
    '<button class="paso otra-vez" style="--d:5.5s" id="reiniciar">↺ Ver otra vez</button>';
  irA('e7');
  luego(() => {                       // el gran momento: aparece el monto
    flash(); vibrar([60,50,120]);
    const r = $('.monto').getBoundingClientRect();
    explosion(W / 2, r.top + r.height / 2, 190, 15);
    lluvia(130);
  }, 3700);
  [5000, 6200, 7400].forEach(ms => luego(() => explosion(azar(W * .15, W * .85), azar(H * .12, H * .4), 55, 8), ms));
  luego(() => lluvia(60), 8300);
}

document.addEventListener('click', ev => {
  if (!ev.target.closest('#cobrar')) return;   // el enlace abre TikTok; aquí solo se copia el mensaje
  navigator.clipboard?.writeText(CONFIG.regalo.cobrar.mensaje)
    .then(() => $('#aviso').textContent = '¡Mensaje copiado! Pégalo en TikTok 💌')
    .catch(() => $('#aviso').textContent = `Escríbeme: ${CONFIG.regalo.cobrar.mensaje}`);
});

document.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b || ocupado) return;
  if (musica.paused) sonar();

  if (b.classList.contains('globo')) {
    reventar(b);
  } else if (b.dataset.ir) {
    const r = b.getBoundingClientRect();
    explosion(r.left + r.width / 2, r.top, 26, 7);
    irA(b.dataset.ir);
  } else if (b.id === 'abrirRegalo') {
    ocupado = true; b.style.visibility = 'hidden';
    $('#regalo').classList.add('abierto'); vibrar(80);
    luego(() => {
      const r = $('#regalo').getBoundingClientRect();
      flash(); explosion(W / 2, r.top + r.height * .45, 160, 14);
    }, 550);
    luego(() => irA('e3'), 1900);
  } else if (b.id === 'abrirSobre') {
    ocupado = true; b.style.visibility = 'hidden';
    $('#sobre').classList.add('abierto'); vibrar(80);
    luego(() => {
      const r = $('#sobre').getBoundingClientRect();
      flash(); explosion(W / 2, r.top + r.height * .2, 140, 13);
    }, 900);
    luego(iniciarJuego, 2100);
  } else if (b.id === 'reiniciar') {
    relojes.forEach(clearTimeout); relojes = []; particulas = [];
    $('#regalo').classList.remove('abierto'); $('#sobre').classList.remove('abierto');
    $('#abrirRegalo').style.visibility = $('#abrirSobre').style.visibility = '';
    irA('e1');
  }
});

let ancho = 0;
addEventListener('resize', () => {
  // En Android la barra del navegador cambia solo el alto
  if (Math.abs(innerWidth - ancho) > 1 || Math.abs(innerHeight - H) > 120) { ancho = innerWidth; ajustar(); }
});
ancho = innerWidth; ajustar();
requestAnimationFrame(cuadro);
})();
