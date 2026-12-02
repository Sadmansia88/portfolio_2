/* Small helpers shared by every module. Exposed as window.U */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const pad = (n) => String(n).padStart(2, "0");
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const catById = (id) => window.CATEGORIES.find((c) => c.id === id);
  const catsOf = (type) => window.CATEGORIES.filter((c) => c.type === type);
  const projectBySlug = (slug) => window.PROJECTS.find((p) => p.slug === slug);
  const projectsIn = (catId) => window.PROJECTS.filter((p) => p.category === catId).sort((a, b) => b.year - a.year);
  const projectsOf = (type) => window.PROJECTS.filter((p) => p.type === type);
  const featured = (type) => window.PROJECTS.filter((p) => p.type === type && p.featured);

  const chipLabel = (c) => {
    let t = c.title;
    if (t.includes("/")) t = t.split("/").pop().trim();
    return t.replace(/ (Photography|Cinematography)$/, "").replace(/ Films$/, " Films");
  };

  const isFile = (u) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(u || "");
  function embedUrl(u) {
    if (!u) return null;
    let m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/i);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1`;
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0`;
    return null;
  }

  /** <img> with sizes so the browser reserves space and lazy-loads. Supports optional srcset. */
  function img(item, alt, opts = {}) {
    const { lazy = true, cls = "", priority = false, sizes = "100vw" } = opts;
    const src = typeof item === "string" ? item : item.src;
    const w = item.w || opts.w;
    const h = item.h || opts.h;
    const srcset = item.srcset ? ` srcset="${esc(item.srcset)}" sizes="${esc(opts.sizes || item.sizes || sizes)}"` : "";
    return `<img${cls ? ` class="${cls}"` : ""} src="${esc(src)}"${srcset} alt="${esc(alt)}"${w && h ? ` width="${w}" height="${h}"` : ""}${
      priority ? ' fetchpriority="high"' : lazy ? ' loading="lazy"' : ""
    } decoding="async" draggable="false">`;
  }

  const ARROW = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const ARROW_R = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const PLAY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>';

  window.U = { $, $$, esc, pad, REDUCED, sleep, catById, catsOf, projectBySlug, projectsIn, projectsOf, featured, chipLabel, isFile, embedUrl, img, ARROW, ARROW_R, PLAY };
})();
