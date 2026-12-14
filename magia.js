/* «La magia te encuentra» · capa de interacción de la landing (14/12/2026)
   1. Estela: destellos dorados de cuatro puntas (la media estrella del isotipo, completa) siguen al cursor; al hacer clic o tocar, estallan.
   2. Polvo dorado: partículas que flotan y titilan alrededor de la miniatura entre los dedos, continuando los brillos de la foto.
   3. Hipérbole: al desplazar, la foto del cabezal hace zoom hacia la miniatura y el titular se despide hacia arriba.
   No corre con «reducir movimiento» ni en las capturas (?captura). */
(function () {
  var quieto = location.search.indexOf("captura") >= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (quieto) return;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var TONOS = ["#D4A633", "#E9C46A", "#F6E3A1", "#FFF4D0"];

  /* sprites pre-dibujados: estrella de cuatro puntas con halo, y punto de luz */
  function estrella(color) {
    var s = Math.ceil(24 * DPR), c = document.createElement("canvas"); c.width = c.height = s * 2;
    var x = c.getContext("2d"); x.translate(s, s); x.scale(s, s);
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(255,236,170,.55)"); g.addColorStop(.35, "rgba(212,166,51,.18)"); g.addColorStop(1, "rgba(212,166,51,0)");
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI * 2); x.fill();
    x.fillStyle = color; x.beginPath(); x.moveTo(0, -.9);
    x.quadraticCurveTo(.12, -.12, .9, 0); x.quadraticCurveTo(.12, .12, 0, .9);
    x.quadraticCurveTo(-.12, .12, -.9, 0); x.quadraticCurveTo(-.12, -.12, 0, -.9); x.closePath(); x.fill();
    return c;
  }
  var ESTRELLAS = TONOS.map(estrella);
  var LUZ = (function () {
    var s = 32, c = document.createElement("canvas"); c.width = c.height = s * 2;
    var x = c.getContext("2d"), g = x.createRadialGradient(s, s, 0, s, s, s);
    g.addColorStop(0, "rgba(255,240,190,1)"); g.addColorStop(.25, "rgba(240,200,100,.75)"); g.addColorStop(1, "rgba(212,166,51,0)");
    x.fillStyle = g; x.fillRect(0, 0, s * 2, s * 2); return c;
  })();

  /* ---------- 1 · estela del cursor ---------- */
  var cv = document.createElement("canvas"); cv.className = "magia-estela"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var cx = cv.getContext("2d"), W = 0, H = 0, P = [], corriendo = false;
  function talla() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px"; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  talla(); addEventListener("resize", talla);

  function nace(x, y, fuerza, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = fuerza * (0.3 + Math.random());
      P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.25, r: 4 + Math.random() * 9,
        rot: Math.random() * Math.PI, vr: (Math.random() - .5) * 0.08, t: 0, vida: 42 + Math.random() * 40,
        s: ESTRELLAS[(Math.random() * ESTRELLAS.length) | 0], luz: Math.random() < .45 });
    }
    if (P.length > 260) P.splice(0, P.length - 260);
    if (!corriendo) { corriendo = true; requestAnimationFrame(paso); }
  }
  function paso() {
    cx.clearRect(0, 0, W, H);
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.t++;
      if (p.t > p.vida) { P.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.035; p.rot += p.vr;
      var k = p.t / p.vida, al = (k < .15 ? k / .15 : 1 - (k - .15) / .85) * (0.75 + 0.25 * Math.sin(p.t * 0.5)), r = p.r * (1 - k * 0.5);
      cx.globalAlpha = Math.max(0, al);
      if (p.luz) cx.drawImage(LUZ, p.x - r * .6, p.y - r * .6, r * 1.2, r * 1.2);
      else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.drawImage(p.s, -r, -r, r * 2, r * 2); cx.restore(); }
    }
    cx.globalAlpha = 1;
    if (P.length) requestAnimationFrame(paso); else { corriendo = false; cx.clearRect(0, 0, W, H); }
  }
  var ux = null, uy = null;
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    if (ux === null) { ux = e.clientX; uy = e.clientY; return; }
    var d = Math.hypot(e.clientX - ux, e.clientY - uy); if (d < 9) return;
    nace(e.clientX, e.clientY, 0.9, Math.min(3, 1 + ((d / 40) | 0))); ux = e.clientX; uy = e.clientY;
  }, { passive: true });
  addEventListener("pointerdown", function (e) { nace(e.clientX, e.clientY, 3.2, e.pointerType === "touch" ? 14 : 22); if (e.pointerType === "touch" && navigator.vibrate) navigator.vibrate(8); }, { passive: true });
  var tx0 = null, ty0 = null;
  addEventListener("touchmove", function (e) { var t = e.touches[0]; if (!t) return; if (tx0 !== null && Math.hypot(t.clientX - tx0, t.clientY - ty0) < 14) return; nace(t.clientX, t.clientY, 0.8, 2); tx0 = t.clientX; ty0 = t.clientY; }, { passive: true });
  addEventListener("touchend", function () { tx0 = ty0 = null; }, { passive: true });
  window.magiaNace = nace;

  /* ---------- 2 y 3 · cabezal: polvo dorado y zoom hacia la miniatura ---------- */
  var cab = document.querySelector(".cabezal"), foto = cab && cab.querySelector(".foto");
  if (!cab || !foto) return;
  var pc = document.createElement("canvas"); pc.className = "magia-polvo"; pc.setAttribute("aria-hidden", "true");
  foto.insertAdjacentElement("afterend", pc);
  var px = pc.getContext("2d"), CW = 0, CH = 0, M = { x: 0, y: 0, r: 100 }, motas = [], vivo = false;
  var texto = cab.querySelector(".caja");

  /* la miniatura está al 70 % × 55 % de la foto: se ubica según object-fit: cover y object-position, en cada tamaño de pantalla */
  function miniatura() {
    var w = foto.clientWidth, h = foto.clientHeight, s = Math.max(w / 2880, h / 1620), dw = 2880 * s, dh = 1620 * s;
    var op = getComputedStyle(foto).objectPosition.split(" "), ax = parseFloat(op[0]) / 100, ay = parseFloat(op[1] || "50") / 100;
    var ox = (w - dw) * (isNaN(ax) ? .5 : ax), oy = (h - dh) * (isNaN(ay) ? .5 : ay);
    return { lx: ox + 0.70 * dw, ly: oy + 0.55 * dh, x: foto.offsetLeft + ox + 0.70 * dw, y: foto.offsetTop + oy + 0.55 * dh, r: 0.15 * dw };
  }
  function tallaCab() {
    CW = cab.clientWidth; CH = cab.clientHeight;
    pc.width = CW * DPR; pc.height = CH * DPR; pc.style.width = CW + "px"; pc.style.height = CH + "px"; px.setTransform(DPR, 0, 0, DPR, 0, 0);
    M = miniatura();
    foto.style.transformOrigin = M.lx + "px " + M.ly + "px";
    pc.style.transformOrigin = M.x + "px " + M.y + "px";
    zoom();
  }
  function mota(alAzar) {
    var a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * M.r * 1.3;
    return { x: M.x + Math.cos(a) * d, y: M.y + Math.sin(a) * d * 0.8, vy: -(0.12 + Math.random() * 0.35),
      fase: Math.random() * 6.28, amp: 0.2 + Math.random() * 0.5, r: 1.5 + Math.random() * 4.5,
      t: alAzar ? Math.random() * 400 : 0, vida: 260 + Math.random() * 260 };
  }
  function polvo() {
    px.clearRect(0, 0, CW, CH);
    for (var i = 0; i < motas.length; i++) {
      var m = motas[i]; m.t++;
      if (m.t > m.vida) { motas[i] = mota(false); continue; }
      m.y += m.vy; m.x += Math.sin(m.t * 0.02 + m.fase) * m.amp * 0.4;
      var k = m.t / m.vida, al = Math.sin(Math.PI * k) * (0.55 + 0.45 * Math.sin(m.t * 0.07 + m.fase)), r = m.r * 2.2;
      px.globalAlpha = Math.max(0, al) * 0.9; px.drawImage(LUZ, m.x - r, m.y - r, r * 2, r * 2);
    }
    px.globalAlpha = 1;
    if (vivo) requestAnimationFrame(polvo);
  }
  function arranca() { if (!vivo) { vivo = true; requestAnimationFrame(polvo); } }

  /* hipérbole: al bajar, la cámara entra en la miniatura */
  var pedido = false, tx = 0, ty = 0;
  function zoom() {
    pedido = false;
    var y = Math.min(Math.max(scrollY / (cab.offsetHeight || 1), 0), 1), e = 1.06 + y * 0.24, tr = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + e.toFixed(4) + ")";
    foto.style.transform = tr; pc.style.transform = tr;
    if (texto) { texto.style.transform = "translateY(" + (-y * 70) + "px)"; texto.style.opacity = String(1 - y * 0.95); }
  }
  addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(zoom); } }, { passive: true });

  function pide() { if (!pedido) { pedido = true; requestAnimationFrame(zoom); } }
  cab.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var b = cab.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * -22; ty = ((e.clientY - b.top) / b.height - .5) * -14; pide(); });
  cab.addEventListener("pointerleave", function () { tx = ty = 0; pide(); });
  function giro(e) { if (e.gamma == null) return; var g = Math.max(-30, Math.min(30, e.gamma)), bt = Math.max(-25, Math.min(25, (e.beta || 45) - 45)); tx = g / 30 * -18; ty = bt / 25 * -12; pide(); }
  var pedido_permiso = false;
  function activarGiro() { if (pedido_permiso) return; pedido_permiso = true;
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { DeviceOrientationEvent.requestPermission().then(function (r) { if (r === "granted") addEventListener("deviceorientation", giro); }).catch(function () {}); }
    else if (window.DeviceOrientationEvent) addEventListener("deviceorientation", giro); }
  if (matchMedia("(hover: none)").matches) { if (!(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function")) activarGiro(); addEventListener("pointerdown", activarGiro, { passive: true }); }
  tallaCab(); addEventListener("resize", tallaCab);
  if (!foto.complete) foto.addEventListener("load", tallaCab);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tallaCab);
  for (var i = 0; i < 70; i++) motas.push(mota(true));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) arranca(); else vivo = false; }).observe(cab);
  } else arranca();

  /* el destello de bienvenida: al cargar, la magia estalla desde la miniatura */
  setTimeout(function () {
    var b = cab.getBoundingClientRect();
    if (b.bottom > 0) nace(b.left + M.x, b.top + M.y, 3.6, 34);
  }, 900);
})();
