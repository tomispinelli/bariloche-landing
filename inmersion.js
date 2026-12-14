/* Inmersión · segunda capa de «La magia te encuentra» (14/12/2026), pensada primero para el celular.
   - Datos que se cuentan solos al aparecer (67 · 60 km · 650) y estallan en destellos.
   - Sellos de promo que caen como un sello estampado.
   - Fotos que se abren en círculo desde el centro, como una ventana mágica.
   - En la compu: las fotos se inclinan en 3D siguiendo el mouse.
   - En el celular: invitación «Tocá la pantalla» que desaparece con el primer toque.
   No corre con «reducir movimiento» ni en las capturas (?captura). */
(function () {
  if (location.search.indexOf("captura") >= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var tactil = matchMedia("(hover: none)").matches;
  function estalla(el, n, f) { if (!window.magiaNace) return; var b = el.getBoundingClientRect(); window.magiaNace(b.left + b.width / 2, b.top + b.height / 2, f || 3, n || 18); }
  function alVer(sel, fn, umbral) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); fn(x.target); } }); }, { threshold: umbral || .35 });
    document.querySelectorAll(sel).forEach(function (n) { io.observe(n); });
  }

  /* datos que se cuentan solos */
  document.querySelectorAll(".datos b").forEach(function (b) {
    var m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return;
    var fin = +m[1], resto = m[2]; b.dataset.fin = fin; b.dataset.resto = resto; b.textContent = "0" + resto;
  });
  alVer(".datos b", function (b) {
    var fin = +b.dataset.fin, resto = b.dataset.resto, t0 = performance.now(), dur = 1500;
    (function cuenta(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(fin * e) + resto;
      if (k < 1) requestAnimationFrame(cuenta); else { estalla(b, 16, 2.6); b.classList.add("dato-listo"); } })(t0);
  }, .6);

  /* sellos estampados */
  document.querySelectorAll(".sello").forEach(function (s) { s.classList.add("sello-espera"); });
  alVer(".sello", function (s) {
    s.classList.remove("sello-espera"); s.classList.add("sello-cae");
    setTimeout(function () { estalla(s, 22, 3.4); if (tactil && navigator.vibrate) navigator.vibrate(12); }, 420);
  }, .8);

  /* fotos que se abren en círculo */
  var fotos = ".recorrido figure img, .galeria figure img, #galeria figure img";
  document.querySelectorAll(fotos).forEach(function (i) { i.classList.add("ventana"); });
  alVer(fotos, function (i) {
    i.classList.add("ventana-abierta");
    setTimeout(function () { i.classList.remove("ventana", "ventana-abierta"); }, 1300);
  }, .25);

  /* en la compu: inclinación 3D siguiendo el mouse */
  if (!tactil) {
    document.querySelectorAll(".recorrido figure, #galeria figure").forEach(function (f) {
      var img = f.querySelector("img"); if (!img) return;
      f.addEventListener("pointermove", function (e) {
        var b = f.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        img.style.transform = "perspective(900px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg) scale(1.025)";
      });
      f.addEventListener("pointerleave", function () { img.style.transform = ""; });
    });
  }

  /* en el celular: la invitación a tocar */
  if (tactil) {
    var cab = document.querySelector(".cabezal");
    if (cab) {
      var chip = document.createElement("div"); chip.className = "invitacion"; chip.setAttribute("aria-hidden", "true");
      chip.innerHTML = "<i class=\"estrella4\"></i> Tocá la pantalla · la magia te encuentra";
      cab.appendChild(chip);
      setTimeout(function () { chip.classList.add("se-ve"); }, 1800);
      addEventListener("pointerdown", function fuera() { chip.classList.remove("se-ve"); setTimeout(function () { chip.remove(); }, 600); removeEventListener("pointerdown", fuera); }, { passive: true });
    }
  }
})();
