/* Motion engine.
   • Lenis        → smooth scrolling
   • ScrollTrigger→ every scroll-driven effect (reveals, parallax, scrubbed text, pinned horizontal gallery, counters)
   • GSAP         → parallax, scrubbed text, pin, counters, magnetic buttons
   • CSS          → the visual part of reveals/curtain/menu (GPU-friendly, and a safe fallback)
   If the CDN scripts are blocked the site falls back to IntersectionObserver + CSS: still fully usable.
   prefers-reduced-motion switches all of it off. */
(function () {
  const { $, $$, REDUCED } = U;
  const G = window.gsap, ST = window.ScrollTrigger;
  const hasGSAP = !!(G && ST);
  const motionOn = !REDUCED.matches;

  let lenis = null;
  let ctx = null;
  let mm = null;
  let observers = [];
  let cleanups = [];

  const navH = () => ($("#nav") ? $("#nav").offsetHeight : 72);

  /* ----------------------------------------------------------------- init */
  function init() {
    document.documentElement.classList.toggle("motion", motionOn);
    document.documentElement.classList.toggle("gsap", hasGSAP && motionOn);
    if (hasGSAP) G.registerPlugin(ST);

    if (motionOn && window.Lenis) {
      try {
        lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, anchors: false });
        if (hasGSAP) {
          lenis.on("scroll", ST.update);
          G.ticker.add((t) => lenis.raf(t * 1000));
          G.ticker.lagSmoothing(0);
        } else {
          const raf = (t) => {
            lenis.raf(t);
            requestAnimationFrame(raf);
          };
          requestAnimationFrame(raf);
        }
      } catch (e) {
        lenis = null;
      }
    }
    window.addEventListener("load", () => hasGSAP && ST.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => hasGSAP && ST.refresh());
  }

  /* -------------------------------------------------------------- scrolling */
  function scrollToTop(immediate = true) {
    if (lenis) lenis.scrollTo(0, { immediate, force: true });
    else window.scrollTo(0, 0);
  }
  function scrollToEl(el, { immediate = false, offset = 0 } = {}) {
    if (!el) return;
    const o = -(navH() + 56) + offset;
    if (lenis) lenis.scrollTo(el, { offset: o, immediate, duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + o, behavior: immediate || !motionOn ? "auto" : "smooth" });
  }
  function lock(on) {
    document.documentElement.classList.toggle("is-locked", on);
    if (lenis) on ? lenis.stop() : lenis.start();
  }

  /* ---------------------------------------------------------------- helpers */
  /** Run cb the first time `el` scrolls into view. ScrollTrigger when available, IntersectionObserver otherwise. */
  function onEnter(el, cb, start = "top 90%") {
    if (hasGSAP) {
      ST.create({ trigger: el, start, once: true, onEnter: cb });
    } else if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              cb();
              io.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -8% 0px" }
      );
      io.observe(el);
      observers.push(io);
    } else cb();
  }

  function splitNode(node, state, mask) {
    Array.from(node.childNodes).forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((pt) => {
          if (!pt) return;
          if (/^\s+$/.test(pt)) return frag.appendChild(document.createTextNode(" "));
          const w = document.createElement("span");
          if (mask) {
            w.className = "w";
            const i = document.createElement("span");
            i.className = "w__i";
            i.style.setProperty("--wi", state.n++);
            i.textContent = pt;
            w.appendChild(i);
          } else {
            w.className = "sw";
            w.textContent = pt;
            state.n++;
          }
          frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && ch.tagName !== "BR") splitNode(ch, state, mask);
    });
  }

  /* ------------------------------------------------------------------ setup */
  function setup(root) {
    cleanup();
    const run = () => {
      /* ---- text splits */
      $$("[data-split]", root).forEach((el) => {
        if (!motionOn) return;
        splitNode(el, { n: 0 }, true);
        el.classList.add("is-split");
        onEnter(el, () => el.classList.add("is-in"), "top 92%");
      });

      /* ---- reveals */
      $$("[data-reveal], [data-img]", root).forEach((el) => {
        if (!motionOn) return el.classList.add("is-in");
        onEnter(el, () => el.classList.add("is-in"));
      });

      if (motionOn && hasGSAP) {
        /* ---- scrubbed word-by-word text */
        $$("[data-scrub-words]", root).forEach((el) => {
          splitNode(el, { n: 0 }, false);
          const words = $$(".sw", el);
          G.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: 0.6 } });
        });

        /* ---- parallax */
        $$("[data-parallax]", root).forEach((el) => {
          const amp = parseFloat(el.dataset.parallax) || 10;
          const wrap = el.closest("[data-parallax-wrap]") || el.parentElement;
          G.fromTo(el, { yPercent: -amp }, { yPercent: amp, ease: "none", scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true } });
        });

        /* ---- feature cards drift at slightly different speeds */
        $$(".fcard--2, .fcard--4", root).forEach((el) => {
          G.fromTo(el, { y: 50 }, { y: -50, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });

        /* ---- counters */
        $$("[data-count]", root).forEach((el) => {
          const end = +el.dataset.count;
          const o = { v: 0 };
          el.textContent = "0";
          onEnter(el, () => G.to(o, { v: end, duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = Math.round(o.v)) }));
        });

        /* ---- hero scroll-out */
        const hero = $("[data-hero]", root);
        if (hero) {
          const media = $(".hero__media", hero);
          G.to(media, { yPercent: 16, scale: 1.08, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
          G.to($(".hero__content", hero), { yPercent: -14, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "70% top", scrub: true } });
        }

        /* ---- pinned horizontal scroll (desktop only) */
        const hs = $("[data-hscroll]", root);
        if (hs) {
          mm = G.matchMedia();
          mm.add("(min-width: 900px)", () => {
            const track = $(".hscroll__track", hs);
            const view = $(".hscroll__viewport", hs);
            const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);
            hs.classList.add("is-pinned");
            G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: hs, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
            return () => hs.classList.remove("is-pinned");
          });
        }

        /* ---- magnetic buttons (fine pointers only) */
        if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
          $$("[data-magnetic]", root).forEach((el) => {
            const xTo = G.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
            const yTo = G.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
            const move = (e) => {
              const r = el.getBoundingClientRect();
              xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
              yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
            };
            const leave = () => {
              xTo(0);
              yTo(0);
            };
            el.addEventListener("mousemove", move);
            el.addEventListener("mouseleave", leave);
            cleanups.push(() => {
              el.removeEventListener("mousemove", move);
              el.removeEventListener("mouseleave", leave);
            });
          });
        }
      }

      /* ---- sticky category chips follow the section in view */
      const nav = $("[data-catnav]", root);
      if (nav) {
        const chips = $$("[data-cat]", nav);
        const strip = $(".catnav__in", nav);
        const setActive = (id) => {
          chips.forEach((c) => {
            const on = c.dataset.cat === id;
            c.classList.toggle("is-active", on);
            on ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current");
            if (on && strip) strip.scrollTo({ left: c.offsetLeft - strip.clientWidth / 2 + c.clientWidth / 2, behavior: "smooth" });
          });
        };
        $$("[data-cat-section]", root).forEach((sec) => {
          if (hasGSAP) ST.create({ trigger: sec, start: "top 45%", end: "bottom 45%", onToggle: (s) => s.isActive && setActive(sec.dataset.catSection) });
          else if ("IntersectionObserver" in window) {
            const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(sec.dataset.catSection)), { rootMargin: "-45% 0px -50% 0px" });
            io.observe(sec);
            observers.push(io);
          }
        });
      }

      /* ---- hover video previews */
      $$(".thumb", root).forEach((t) => {
        const v = $(".thumb__video", t);
        if (!v) return;
        const host = t.closest("a") || t;
        const enter = () => {
          if (!v.src) v.src = v.dataset.src;
          v.play().catch(() => {});
          t.classList.add("is-hot");
        };
        const leave = () => {
          v.pause();
          t.classList.remove("is-hot");
        };
        host.addEventListener("mouseenter", enter);
        host.addEventListener("mouseleave", leave);
        host.addEventListener("focus", enter);
        host.addEventListener("blur", leave);
      });
    };

    if (hasGSAP && motionOn) {
      ctx = G.context(run, root);
    } else run();

    /* Safety net: anything in the viewport that somehow missed its trigger gets revealed. */
    const t = setTimeout(() => {
      $$("[data-reveal]:not(.is-in), [data-img]:not(.is-in), [data-split]:not(.is-in)", root).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
      });
    }, 2500);
    cleanups.push(() => clearTimeout(t));
    if (hasGSAP) requestAnimationFrame(() => ST.refresh());
  }

  function cleanup() {
    observers.forEach((o) => o.disconnect());
    observers = [];
    cleanups.forEach((f) => f());
    cleanups = [];
    if (mm) {
      mm.revert();
      mm = null;
    }
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    if (hasGSAP) ST.getAll().forEach((s) => s.kill());
  }

  function heroIn() {
    const h = $("[data-hero]");
    if (!h) return;
    requestAnimationFrame(() => h.classList.add("is-in"));
  }

  window.Motion = { init, setup, cleanup, scrollToTop, scrollToEl, lock, heroIn, motionOn, hasGSAP, get lenis() { return lenis; } };
})();
