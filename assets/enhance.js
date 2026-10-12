/* GLOBANZER - mejoras de interaccion. Sin librerias. Todo es opcional:
   si este archivo falla, la pagina sigue completa (nada queda oculto sin JS). */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ES = (doc.lang || "en").slice(0, 2) === "es";

  /* Hero con video: cuando exista un clip aprobado, poner su ruta aqui.
     Mientras sea null, el hero es la foto + luz que sigue el cursor.
     Reglas: sin zoom, sin sonido, se omite con movimiento reducido o ahorro de datos. */
  var HERO_VIDEO = null; // p. ej. "assets/hero-meeting.mp4"

  var nav = document.querySelector(".nav");
  var bar = document.querySelector(".progress i");
  var links = [].slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var toggle = document.querySelector(".nav-toggle");
  var linksBox = document.getElementById("nav-links");

  /* ---- menu movil compacto ---- */
  function closeMenu() {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", "false");
    doc.classList.remove("menu-open");
  }
  if (toggle && linksBox) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      doc.classList.toggle("menu-open", open);
    });
    linksBox.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* Barrido: todo bloque ya visible o ya superado se revela, aunque el scroll
     fuese tan rapido que el observador nunca lo viera. Evita huecos en blanco. */
  function sweepReveal() {
    var pend = document.querySelectorAll(".reveal:not(.in)");
    var lim = window.innerHeight * 0.94;
    for (var i = 0; i < pend.length; i += 1) {
      if (pend[i].getBoundingClientRect().top < lim) pend[i].classList.add("in");
    }
  }

  /* ---- barra de progreso + fondo del menu al hacer scroll ---- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = doc.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      if (nav) nav.classList.toggle("scrolled", window.scrollY > 24);
      sweepReveal();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---- seccion activa en el menu ---- */
  if ("IntersectionObserver" in window && links.length) {
    var map = {};
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute("href").slice(1));
      if (s) map[s.id] = a;
    });
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute("aria-current"); });
          var a = map[en.target.id];
          if (a) a.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ---- aparicion al entrar en pantalla (nunca deja contenido oculto) ---- */
  if (!reduce && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(
      ".section-head, .frames, .chapter-lines li, .method-plate, .convert, .file dl > div, .inquire form, .campus blockquote, .diag-shell, .doors-shell"
    );
    var vh = window.innerHeight;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    [].forEach.call(targets, function (el, i) {
      if (el.getBoundingClientRect().top < vh) return; // ya visible: no tocar
      el.classList.add("reveal");
      el.style.setProperty("--d", (i % 3) * 70 + "ms");
      io.observe(el);
    });
    // red de seguridad: si algo no se reveló en 4 s tras cargar, mostrarlo
    window.setTimeout(function () {
      [].forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.5) el.classList.add("in");
      });
    }, 4000);
  }

  /* ---- hero: luz dorada que sigue al cursor (sin zoom) ---- */
  var hero = document.querySelector(".hero");
  var glow = document.querySelector(".hero-glow");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hero && glow && fine && !reduce) {
    var gx = 0.62, gy = 0.4, tx = gx, ty = gy, raf = 0;
    var step = function () {
      gx += (tx - gx) * 0.08;
      gy += (ty - gy) * 0.08;
      glow.style.setProperty("--gx", (gx * 100).toFixed(1) + "%");
      glow.style.setProperty("--gy", (gy * 100).toFixed(1) + "%");
      raf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      glow.classList.add("on");
      if (!raf) raf = requestAnimationFrame(step);
    });
    hero.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
  }

  /* ---- hero: video opcional con foto de respaldo ---- */
  var saveData = navigator.connection && navigator.connection.saveData;
  if (HERO_VIDEO && hero && !reduce && !saveData) {
    var v = document.createElement("video");
    v.className = "hero-video";
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute("aria-hidden", "true");
    v.setAttribute("tabindex", "-1");
    v.poster = hero.dataset.poster || "";
    v.preload = "metadata";
    v.src = HERO_VIDEO;
    v.addEventListener("canplay", function () { v.classList.add("on"); });
    v.addEventListener("error", function () { v.remove(); });
    hero.insertBefore(v, hero.firstChild);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) v.pause(); else v.play().catch(function () {});
    });
  }

  /* ---- formulario: estado del boton y validacion amable ---- */
  var form = document.getElementById("inquire-form");
  if (form) {
    var btn = form.querySelector("button[type=submit]");
    var status = document.getElementById("inquire-status");
    if (status) { status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); }
    form.addEventListener("submit", function () {
      if (btn) { btn.disabled = true; btn.classList.add("is-busy"); }
      form.setAttribute("aria-busy", "true");
      window.setTimeout(function () {
        if (btn) { btn.disabled = false; btn.classList.remove("is-busy"); }
        form.removeAttribute("aria-busy");
      }, 6000);
    }, true);
    [].forEach.call(form.querySelectorAll("input[required]"), function (inp) {
      inp.addEventListener("blur", function () {
        inp.classList.toggle("is-bad", !inp.checkValidity() && inp.value !== "");
      });
      inp.addEventListener("input", function () {
        if (inp.checkValidity()) inp.classList.remove("is-bad");
      });
    });
  }

  /* ---- enlaces internos: respetar menu fijo al saltar ---- */
  doc.style.scrollPaddingTop = "4.5rem";
  void ES;
})();
