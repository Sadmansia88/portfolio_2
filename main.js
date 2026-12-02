/* App shell: hash router, page transitions, nav, loader, SEO meta. */
(function () {
  const { $, $$, esc, REDUCED, sleep } = U;
  const S = window.SITE;
  const main = $("#main");
  const curtain = $("#curtain");
  const curtainLabel = $("#curtainLabel");
  const menu = $("#menu");
  const menuBtn = $("#menuBtn");
  const nav = $("#nav");

  let busy = false;
  let current = null;
  let first = true;

  /* ---------------------------------------------------------- site bindings */
  function bindSite() {
    $$("[data-site]").forEach((el) => (el.textContent = S[el.dataset.site] || el.textContent));
    $$("[data-site-mail]").forEach((el) => {
      el.textContent = S.email;
      el.href = "mailto:" + S.email;
    });
    $("#year").textContent = new Date().getFullYear();
    $("#footerSocial").insertAdjacentHTML(
      "beforeend",
      Object.entries(S.social).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("") + `<a href="mailto:${esc(S.email)}">Email</a>`
    );
    $("#toTop").addEventListener("click", () => Motion.scrollToEl(document.body, { offset: 0 }) || Motion.scrollToTop(false));
  }

  /* ------------------------------------------------------------------ meta */
  function setMeta(r, hash) {
    document.title = r.title;
    const set = (sel, attr, val) => {
      const el = $(sel);
      el && el.setAttribute(attr, val);
    };
    set('meta[name="description"]', "content", r.desc || "");
    set('meta[property="og:title"]', "content", r.title);
    set('meta[property="og:description"]', "content", r.desc || "");
    set('meta[property="og:image"]', "content", r.image || S.ogImage);
    let canon = $('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement("link");
      canon.rel = "canonical";
      document.head.appendChild(canon);
    }
    canon.href = S.url + "/" + hash;
  }

  /* ---------------------------------------------------------------- routing */
  function parse() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const [path, qs] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    const query = Object.fromEntries(new URLSearchParams(qs || ""));
    return { parts, query, key: path || "/" };
  }

  function resolve({ parts, query }) {
    const [a, b] = parts;
    switch (a) {
      case undefined: return { nav: "home", label: "Home", view: () => Views.home() };
      case "photography": return { nav: "photography", label: "Photography", view: () => Views.photography(b) };
      case "cinematography": return { nav: "cinematography", label: "Cinematography", view: () => Views.cinematography(b) };
      case "project": {
        const p = U.projectBySlug(b);
        return { nav: p ? p.type : "", label: p ? p.title : "Not found", view: () => Views.project(b) };
      }
      case "about": return { nav: "about", label: "About", view: () => Views.about() };
      case "services": return { nav: "services", label: "Services", view: () => Views.services() };
      case "contact": return { nav: "contact", label: "Contact", view: () => Views.contact(query) };
      default: return { nav: "", label: "Not found", view: () => Views.notFound() };
    }
  }

  const sameBase = (a, b) => a && b && a.parts[0] === b.parts[0] && a.parts[1] !== undefined && b.parts[1] !== undefined && ["photography", "cinematography"].includes(a.parts[0]);

  function setActiveNav(name) {
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === name;
      a.classList.toggle("is-active", on);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  }

  function render(route, r) {
    Views.initPlayers && $$("[data-player]", main).forEach((p) => p._destroy && p._destroy());
    main.innerHTML = r.html;
    setMeta(r, location.hash || "#/");
    setActiveNav(route.nav);
    $("#footer").hidden = false;
    r.init && r.init(main);
    Views.initPlayers(main);
    Motion.setup(main);
  }

  async function go(first) {
    if (busy) return;
    const loc = parse();
    const route = resolve(loc);
    const r = route.view();

    // Same page, only the category changed: smooth-scroll instead of a full transition.
    if (current && sameBase(current.loc, loc)) {
      current.loc = loc;
      if (r.scrollTo) Motion.scrollToEl($("#" + r.scrollTo));
      return;
    }

    busy = true;
    if (!first) {
      closeMenu(true);
      curtainLabel.textContent = route.label;
      if (Motion.motionOn) {
        curtain.classList.add("is-in");
        await sleep(620);
      }
    }
    Motion.scrollToTop(true);
    render(route, r);
    current = { loc, route };
    main.focus({ preventScroll: true });

    if (r.scrollTo) {
      await sleep(first ? 60 : 30);
      Motion.scrollToEl($("#" + r.scrollTo), { immediate: true });
    }
    if (!first && Motion.motionOn) {
      await sleep(80);
      curtain.classList.remove("is-in");
      curtain.classList.add("is-out");
      await sleep(700);
      curtain.classList.remove("is-out");
    }
    Motion.heroIn();
    busy = false;
    // route changed while transitioning
    const now = parse().key;
    if (now !== loc.key) go(false);
  }

  /* ------------------------------------------------------------------- menu */
  function openMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    $(".nav__toggle-label", menuBtn).textContent = "Close";
    document.documentElement.classList.add("menu-open");
    Motion.lock(true);
    const f = $("a", menu);
    f && setTimeout(() => f.focus({ preventScroll: true }), 120);
  }
  function closeMenu(instant) {
    if (menu.hidden) return;
    menu.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    $(".nav__toggle-label", menuBtn).textContent = "Menu";
    document.documentElement.classList.remove("menu-open");
    Motion.lock(false);
    setTimeout(() => (menu.hidden = true), instant ? 0 : 600);
  }

  function bindUI() {
    menuBtn.addEventListener("click", () => (menu.hidden || !menu.classList.contains("is-open") ? openMenu() : closeMenu()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });
    // Close the menu on any link tap, even when it's the same route.
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='#/']");
      if (!a) return;
      if (!menu.hidden) closeMenu();
      // Re-clicking the current page: just scroll to top.
      if (a.getAttribute("href") === (location.hash || "#/")) {
        e.preventDefault();
        Motion.scrollToTop(false);
      }
    });
    window.addEventListener("hashchange", () => go(false));

    // Nav background after scrolling; hide on scroll down, show on scroll up.
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle("is-solid", y > 40);
      nav.classList.toggle("is-hidden", y > lastY && y > 480 && menu.hidden);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ----------------------------------------------------------------- loader */
  async function loader() {
    const el = $("#loader");
    const bar = $("#loaderBar");
    const num = $("#loaderCount");
    const skip = REDUCED.matches || /[?&]noloader/.test(location.search);
    if (skip) {
      el.remove();
      return;
    }
    document.documentElement.classList.add("is-loading");
    const hero = new Image();
    const heroReady = new Promise((r) => {
      hero.onload = hero.onerror = r;
      hero.src = S.heroImage;
    });
    const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    const dur = 1700;
    const t0 = performance.now();
    await new Promise((resolve) => {
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        bar.style.transform = `scaleX(${e})`;
        num.textContent = String(Math.round(e * 100)).padStart(3, "0");
        p < 1 ? requestAnimationFrame(tick) : resolve();
      };
      requestAnimationFrame(tick);
    });
    await Promise.race([Promise.all([heroReady, fonts]), sleep(2500)]);
    el.classList.add("is-done");
    await sleep(900);
    el.remove();
    document.documentElement.classList.remove("is-loading");
  }

  /* ------------------------------------------------------------------- boot */
  async function boot() {
    bindSite();
    bindUI();
    Motion.init();
    const p = loader();
    // Build the first page while the loader runs so the reveal starts instantly.
    await go(true);
    await p;
    Motion.heroIn();
  }

  // Scripts are `defer`red, so by now the DOM is ready; libraries load before our scripts (same order).
  boot();
})();
