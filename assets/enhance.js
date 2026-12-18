// Navegación, portada y progreso. El diagnóstico permanece en la sesión local.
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

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector(".hero");
  const walk = hero.querySelector(".walk video");
  const switchWalk = hero.querySelector(".walk-toggle");
  const auto = !navigator.connection?.saveData;
  let wanted = auto && !motion.matches;
  let visible = false;

  function updateWalk() {
    const playing = !walk.paused;
    const label = playing ? switchWalk.dataset.pauseWalk : switchWalk.dataset.playWalk;
    switchWalk.classList.toggle("running", playing);
    switchWalk.setAttribute("aria-label", label);
    switchWalk.title = label;
  }
  function syncWalk() {
    if (visible && wanted && !document.hidden) {
      walk.play().catch(error => {
        if (error.name !== "AbortError") wanted = false;
        updateWalk();
      });
    } else walk.pause();
  }
  switchWalk.addEventListener("click", () => {
    wanted = walk.paused;
    syncWalk();
  });
  walk.addEventListener("playing", () => {
    walk.classList.add("ready");
    updateWalk();
  });
  walk.addEventListener("pause", updateWalk);
  walk.addEventListener("error", () => {
    walk.classList.remove("ready");
    switchWalk.hidden = true;
    wanted = false;
  });
  motion.addEventListener("change", () => {
    wanted = auto && !motion.matches;
    syncWalk();
  });
  document.addEventListener("visibilitychange", syncWalk);
  if (walk.canPlayType("video/mp4")) {
    switchWalk.hidden = false;
    updateWalk();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncWalk();
      }).observe(hero);
    } else {
      visible = true;
      syncWalk();
    }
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
  animateMark();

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
