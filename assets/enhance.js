// Navegación, galería y progreso. El diagnóstico permanece en la sesión local.
(() => {
  "use strict";
  const nav = document.querySelector(".nav");
  const toggle = nav.querySelector(".nav-toggle");
  const links = [...nav.querySelectorAll('.nav-links a, .contact-link')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  const bar = document.querySelector(".progress i");
  const mobile = matchMedia("(max-width: 1000px)");
  const narrow = matchMedia("(max-width: 540px)");
  const contact = nav.querySelector(".contact-link");
  function relocate() {
    nav.querySelector(narrow.matches ? ".nav-links" : ".nav-right").appendChild(contact);
    openMenu(false);
  }
  narrow.addEventListener("change", relocate);
  relocate();
  function openMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => openMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      openMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", e => {
    if (!nav.contains(e.target) || e.target.closest("a")) openMenu(false);
  });
  document.addEventListener("focusin", e => {
    if (!nav.contains(e.target)) openMenu(false);
  });
  mobile.addEventListener("change", () => openMenu(false));
  function sync() {
    nav.classList.toggle("solid", scrollY > 30);
    bar.style.transform = "scaleX(" + Math.max(0,Math.min(1,scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight))) + ")";
    const active = sections.findIndex(section => {
      const r = section.getBoundingClientRect();
      return r.top <= nav.offsetHeight + 70 && r.bottom > nav.offsetHeight + 70;
    });
    links.forEach((link,i) => {
      if (i === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  let frame;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = null; sync(); });
  }
  addEventListener("scroll", schedule, {passive:true});
  addEventListener("resize", schedule);
  sync();

  const gallery = document.querySelector(".hero");
  const slides = [...gallery.querySelectorAll(".gallery img")];
  const number = gallery.querySelector(".count b");
  const progress = gallery.querySelector(".track i");
  // The photos stay available if autoplay is off or playback fails.
  const film = gallery.querySelector(".monolith video");
  const tools = gallery.querySelector(".film-tools");
  const play = tools.querySelector(".film-toggle");
  const audio = tools.querySelector(".film-audio");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let request = 0;
  function label(button, value) {
    button.setAttribute("aria-label", value);
    button.title = value;
  }
  function updateFilm() {
    const active = !film.paused && !film.ended;
    tools.classList.toggle("playing", active);
    tools.classList.toggle("audible", !film.muted);
    label(play, active ? play.dataset.filmPause : play.dataset.filmPlay);
    label(audio, film.muted ? audio.dataset.on : audio.dataset.off);
  }
  function dismissFilm() {
    request++;
    gallery.classList.remove("filming");
    film.pause();
    film.muted = true;
    updateFilm();
  }
  async function startFilm() {
    const id = ++request;
    if (film.currentTime && !gallery.classList.contains("filming")) film.currentTime = 0;
    try {
      await film.play();
      if (id === request && !film.paused) gallery.classList.add("filming");
    } catch {
      if (id === request) dismissFilm();
    }
  }
  play.addEventListener("click", () => {
    if (film.paused) startFilm();
    else film.pause();
  });
  audio.addEventListener("click", () => {
    film.muted = !film.muted;
    if (!film.muted && film.paused) startFilm();
  });
  for (const event of ["play", "pause", "volumechange"]) film.addEventListener(event, updateFilm);
  film.addEventListener("ended", dismissFilm);
  film.addEventListener("error", () => {
    dismissFilm();
    tools.hidden = true;
  });
  motion.addEventListener("change", () => {
    if (motion.matches) dismissFilm();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) film.pause();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) dismissFilm();
    }).observe(gallery);
  }
  if (film.canPlayType("video/mp4")) {
    tools.hidden = false;
    updateFilm();
    if (!motion.matches && !navigator.connection?.saveData && !document.hidden &&
        (!location.hash || location.hash === "#top") && scrollY < 50) startFilm();
  }

  // A separate silent cut animates only the symbol, also when the header is sticky.
  const brand = nav.querySelector(".brand");
  const mark = brand.querySelector("video");
  const stopMark = () => {
    brand.classList.remove("moving");
    mark.pause();
  };
  function animateMark() {
    if (motion.matches || navigator.connection?.saveData || document.hidden || !mark.paused) return;
    mark.classList.remove("closing");
    if (mark.currentTime) mark.currentTime = 0;
    mark.play().catch(stopMark);
  }
  mark.addEventListener("playing", () => brand.classList.add("moving"));
  mark.addEventListener("timeupdate", () => {
    if (mark.currentTime >= 2.85) mark.classList.add("closing");
    if (mark.currentTime >= 3.55) brand.classList.remove("moving");
  });
  mark.addEventListener("ended", stopMark);
  mark.addEventListener("error", stopMark);
  motion.addEventListener("change", () => { if (motion.matches) stopMark(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopMark(); });
  brand.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") animateMark(); });
  brand.addEventListener("focus", animateMark);
  brand.addEventListener("click", animateMark);
  film.addEventListener("pause", stopMark);
  film.addEventListener("play", animateMark);
  animateMark();

  let selected = 0;
  function move(step) {
    dismissFilm();
    selected = (selected + step + slides.length) % slides.length;
    slides.forEach((slide,i) => slide.classList.toggle("current", i === selected));
    number.textContent = String(selected + 1).padStart(2,"0");
    progress.style.transform = "translateX(" + selected * 100 + "%)";
  }
  gallery.querySelectorAll("[data-move]").forEach(button => {
    button.addEventListener("click", () => move(Number(button.dataset.move)));
  });
  gallery.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let origin;
  gallery.addEventListener("touchstart", e => {
    origin = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  gallery.addEventListener("touchend", e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) move(dx > 0 ? -1 : 1);
    origin = null;
  }, {passive:true});

  const form = document.getElementById("inquire-form");
  const send = form.querySelector("button[type=submit]");
  const status = document.getElementById("inquire-status");
  const restore = () => {
    send.disabled = false;
    form.removeAttribute("aria-busy");
  };
  const observer = new MutationObserver(() => {
    if (status.textContent !== form.dataset.sending) restore();
  });
  observer.observe(status, {childList:true,characterData:true,subtree:true});
  form.addEventListener("submit", () => {
    if (form.elements._gotcha.value) return;
    send.disabled = true;
    form.setAttribute("aria-busy","true");
  }, true);
  for (const field of form.querySelectorAll("[required]")) {
    const validate = () => field.classList.toggle("is-bad", !!field.value && !field.checkValidity());
    field.addEventListener("blur", validate);
    field.addEventListener("input", validate);
  }
})();
