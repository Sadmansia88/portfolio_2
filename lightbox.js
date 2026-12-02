/* Fullscreen lightbox: keyboard, swipe, focus-trap, preload, native fullscreen.
   Any element with data-lb="<groupKey>" data-i="<index>" opens it; groups live in window.LBGROUPS. */
(function () {
  const { $ } = U;
  const root = $("#lightbox");
  const img = $("#lbImg");
  const cap = $("#lbCaption");
  const count = $("#lbCount");
  const btnClose = $("#lbClose");
  const btnPrev = $("#lbPrev");
  const btnNext = $("#lbNext");
  const btnFull = $("#lbFull");
  const stage = $("#lbStage");

  let list = [];
  let i = 0;
  let opener = null;
  let open = false;

  const show = (n, dir = 0) => {
    i = (n + list.length) % list.length;
    const it = list[i];
    stage.classList.add("is-swap");
    stage.style.setProperty("--dir", dir);
    const next = new Image();
    const apply = () => {
      img.src = it.src;
      img.style.setProperty("--ar", it.w && it.h ? (it.w / it.h).toFixed(4) : "1.5");
      img.alt = it.caption || "";
      cap.innerHTML = `<b>${U.esc(it.caption || "")}</b>${it.title ? `<span>${U.esc(it.title)}</span>` : ""}`;
      count.textContent = `${U.pad(i + 1)} / ${U.pad(list.length)}`;
      requestAnimationFrame(() => stage.classList.remove("is-swap"));
    };
    next.onload = apply;
    next.onerror = apply;
    next.src = it.src;
    [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach((n2) => {
      if (n2) new Image().src = n2.src;
    });
    root.classList.toggle("is-single", list.length < 2);
  };

  const openBox = (key, idx, from) => {
    const g = (window.LBGROUPS || {})[key];
    if (!g || !g.length) return;
    list = g;
    opener = from || document.activeElement;
    open = true;
    root.hidden = false;
    document.documentElement.classList.add("lb-open");
    window.Motion && Motion.lock(true);
    requestAnimationFrame(() => root.classList.add("is-open"));
    show(idx, 0);
    btnClose.focus();
  };

  const close = () => {
    if (!open) return;
    open = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    root.classList.remove("is-open");
    document.documentElement.classList.remove("lb-open");
    window.Motion && Motion.lock(false);
    setTimeout(() => {
      if (!open) {
        root.hidden = true;
        img.removeAttribute("src");
      }
    }, 400);
    opener && opener.focus && opener.focus({ preventScroll: true });
  };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-lb]");
    if (t) {
      e.preventDefault();
      openBox(t.dataset.lb, +t.dataset.i || 0, t);
    }
  });
  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", () => show(i - 1, -1));
  btnNext.addEventListener("click", () => show(i + 1, 1));
  btnFull.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else (root.requestFullscreen || root.webkitRequestFullscreen || (() => {})).call(root);
  });
  root.addEventListener("click", (e) => {
    if (e.target === root || e.target === stage) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") show(i + 1, 1);
    else if (e.key === "ArrowLeft") show(i - 1, -1);
    else if (e.key === "Tab") {
      const f = Array.from(root.querySelectorAll("button:not([disabled])")).filter((b) => b.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  let sx = 0, sy = 0;
  root.addEventListener("touchstart", (e) => {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  root.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
  }, { passive: true });

  window.Lightbox = { open: openBox, close, isOpen: () => open };
})();
