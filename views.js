/* Views: every page is a function that returns { title, desc, html, init }.
   Everything is generated from window.PROJECTS / CATEGORIES / SERVICES / ABOUT,
   so adding a project in data.js is all it takes to extend the site. */
(function () {
  const { esc, pad, img, ARROW, ARROW_R, PLAY, catById, catsOf, projectBySlug, projectsIn, projectsOf, featured, chipLabel, isFile, embedUrl } = U;
  const S = window.SITE;
  const groups = (window.LBGROUPS = {});
  let seq = 0;

  const pHref = (p) => `#/project/${p.slug}`;
  const cHref = (c) => `#/${c.type}/${c.id}`;
  const typeLabel = (t) => (t === "photography" ? "Photography" : "Cinematography");

  /* ------------------------------------------------------------ gallery */
  function figure(it, key, k, sizes) {
    const r = (it.w / it.h).toFixed(3);
    return `<figure class="gitem" style="--r:${r}">
      <button type="button" class="gitem__btn" data-lb="${key}" data-i="${it._i}" aria-label="View larger: ${esc(it.caption)}">
        <span class="img-reveal" data-img style="--i:${k % 4};aspect-ratio:${it.w} / ${it.h}">${img(it, it.caption, { sizes })}</span>
        <span class="gitem__cap"><b>${esc(it.caption)}</b>${it.title ? `<i>${esc(it.title)}</i>` : ""}</span>
      </button>
    </figure>`;
  }

  /** Asymmetric editorial gallery: duo → masonry → trio → wide… rhythm, never a uniform grid. */
  function gallery(items, extraClass = "") {
    const key = "g" + ++seq;
    const list = items.map((it, i) => ({ ...it, _i: i }));
    groups[key] = list;
    const sizesFor = { wide: "100vw", solo: "(min-width:900px) 50vw, 100vw", duo: "(min-width:900px) 45vw, 100vw", trio: "(min-width:900px) 30vw, 100vw", mason: "(min-width:900px) 30vw, 50vw" };
    const cycle = [2, 5, 3];
    let ci = 0, buf = [];
    const out = [];
    const flush = () => {
      if (!buf.length) return;
      const kind = buf.length === 1 ? "solo" : buf.length === 2 ? "duo" : buf.length === 3 ? "trio" : "mason";
      out.push({ kind, items: buf });
      buf = [];
    };
    list.forEach((it) => {
      if (it.w / it.h > 2) {
        flush();
        out.push({ kind: "wide", items: [it] });
        return;
      }
      buf.push(it);
      if (buf.length === cycle[ci % cycle.length]) {
        flush();
        ci++;
      }
    });
    flush();
    let k = 0;
    const html = out
      .map((b, bi) => `<div class="gblock gblock--${b.kind}${bi % 2 ? " is-alt" : ""}">${b.items.map((it) => figure(it, key, k++, sizesFor[b.kind])).join("")}</div>`)
      .join("");
    return `<div class="gallery ${extraClass}">${html}</div>`;
  }

  const projectImages = (p) => [{ src: p.cover, w: p.coverW, h: p.coverH, caption: p.title, title: typeLabel(p.type) }, ...p.gallery.map((g) => ({ ...g, title: p.title }))];

  /* --------------------------------------------------------- components */
  const label = (t, cls = "") => `<p class="label ${cls}">${t}</p>`;
  const linkArrow = (href, text, cls = "") => `<a class="link-arrow ${cls}" href="${href}" data-magnetic><span>${text}</span>${ARROW}</a>`;

  function head(lab, title, link) {
    return `<div class="shead"><div>${label(lab)}<h2 class="h2" data-split>${title}</h2></div>${link ? linkArrow(link[0], link[1]) : ""}</div>`;
  }

  function pageHead(lab, title, lead, extra = "") {
    return `<section class="phead"><div class="wrap">
      ${label(lab, "phead__label")}
      <h1 class="phead__title" data-split>${title}</h1>
      <p class="phead__lead" data-reveal>${lead}</p>${extra}
    </div></section>`;
  }

  function catNav(cats, type) {
    return `<nav class="catnav" aria-label="${typeLabel(type)} categories" data-catnav data-lenis-prevent-x>
      <div class="catnav__in">${cats.map((c) => `<a href="${cHref(c)}" data-cat="${c.id}">${esc(chipLabel(c))}</a>`).join("")}</div>
    </nav>`;
  }

  const thumb = (p, cls = "") => {
    const vid = p.preview ? `<video class="thumb__video" muted loop playsinline preload="none" data-src="${esc(p.preview)}"></video>` : "";
    return `<div class="thumb ${cls}">${img({ src: p.cover, w: p.coverW, h: p.coverH }, p.title + " — film still", { sizes: "(min-width:900px) 60vw, 90vw" })}${vid}
      <span class="thumb__bars" aria-hidden="true"><i></i><i></i></span>
      <span class="thumb__play" aria-hidden="true">${PLAY}</span></div>`;
  };

  const emptyNote = (t) => `<p class="empty">${t}</p>`;

  /* --------------------------------------------------------------- HOME */
  function home() {
    const fp = featured("photography").slice(0, 5);
    const fc = featured("cinematography").slice(0, 5);
    const pool = [];
    fp.forEach((p) => {
      pool.push({ src: p.cover, w: p.coverW, h: p.coverH, caption: p.title, title: catById(p.category).title });
      if (p.gallery[1]) pool.push({ ...p.gallery[1], title: p.title });
      if (p.gallery[3]) pool.push({ ...p.gallery[3], title: p.title });
    });
    const sel = pool.filter((_, i) => i % 3 !== 2 || i < 6).slice(0, 11);

    const heroMedia = S.heroVideo
      ? `<video class="hero__video" src="${esc(S.heroVideo)}" poster="${esc(S.heroImage)}" autoplay muted loop playsinline></video>`
      : "";

    const html = `
    <section class="hero" data-hero>
      <div class="hero__media">
        ${img({ src: S.heroImage, w: 1920, h: 1080 }, "Silhouette of a cinematographer beside a camera on a tripod at golden hour", { priority: true })}
        ${heroMedia}
      </div>
      <div class="hero__shade"></div>
      <div class="hero__content wrap">
        <p class="label hero__eyebrow" data-hero-in>${esc(S.name)} <span>/</span> ${esc(S.role)}</p>
        <h1 class="hero__title" aria-label="Capturing moments. Creating stories.">
          <span class="line" aria-hidden="true"><span class="line__in">Capturing moments.</span></span>
          <span class="line" aria-hidden="true"><span class="line__in">Creating <em>stories.</em></span></span>
        </h1>
        <p class="hero__sub" data-hero-in>${esc(S.role)} — Turning Visual Moments Into Timeless Stories.</p>
        <div class="hero__links" data-hero-in>
          <a class="hero__link" href="#/photography" data-magnetic><span>Explore Photography</span>${ARROW}</a>
          <a class="hero__link" href="#/cinematography" data-magnetic><span>Explore Cinematography</span>${ARROW}</a>
        </div>
      </div>
      <div class="hero__scroll" data-hero-in aria-hidden="true"><span>Scroll</span><i></i></div>
      <p class="label hero__loc" data-hero-in>${esc(S.location)} · 23.81°N 90.41°E</p>
    </section>

    <section class="section section--ivory vision">
      <div class="wrap">
        ${label("Creative vision", "label--dark")}
        <p class="vision__text" data-scrub-words>I believe a photograph should feel like a memory, and a film should feel like a place you have been. My work lives in the space between the two — patient, tactile and lit with intent — where a single frame can hold an entire story.</p>
        <div class="vision__foot">
          <div class="stats">
            ${S.stats.map((s) => `<div class="stat"><b class="stat__n"><span data-count="${s.value}">${s.value}</span>${esc(s.suffix)}</b><span class="stat__l">${esc(s.label)}</span></div>`).join("")}
          </div>
          ${linkArrow("#/about", "More about me", "link-arrow--dark")}
        </div>
      </div>
    </section>

    <section class="section featp">
      <div class="wrap">
        ${head("01 — Photography", "Moments, <em>held still.</em>", ["#/photography", "All photography"])}
        <div class="featgrid">
          ${fp
            .map(
              (p, i) => `<a class="fcard fcard--${i + 1}" href="${pHref(p)}" data-parallax-card>
            <span class="img-reveal" data-img style="aspect-ratio:${i % 2 ? "4 / 5" : i === 3 ? "16 / 10" : "4 / 3"}">${img({ src: p.cover, w: p.coverW, h: p.coverH }, p.title + " — " + p.tagline, { sizes: "(min-width:900px) 50vw, 100vw" })}</span>
            <span class="fcard__meta"><span class="label">${esc(chipLabel(catById(p.category)))} · ${p.year}</span><h3 class="fcard__title">${esc(p.title)}</h3><p>${esc(p.tagline)}</p></span>
          </a>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section section--alt hscroll" data-hscroll>
      <div class="wrap hscroll__head">
        ${head("02 — Cinematography", "Stories, <em>in motion.</em>", ["#/cinematography", "All cinematography"])}
      </div>
      <div class="hscroll__viewport">
        <div class="hscroll__track">
          ${fc
            .map(
              (p) => `<a class="ccard" href="${pHref(p)}">
            ${thumb(p)}
            <span class="ccard__meta"><span class="label">${esc(chipLabel(catById(p.category)))} · ${p.year}</span><h3>${esc(p.title)}</h3><p>${esc(p.role)}</p></span>
          </a>`
            )
            .join("")}
          <a class="ccard ccard--end" href="#/cinematography"><span class="ccard__endtext">All films</span>${ARROW_R}</a>
        </div>
      </div>
    </section>

    <section class="break" aria-label="Quote">
      <div class="break__media" data-parallax-wrap>${img({ src: "assets/img/where-the-hills-exhale-4.svg", w: 1890, h: 810 }, "", { sizes: "100vw" }).replace("<img", '<img data-parallax="14"')}</div>
      <blockquote class="break__quote" data-split>Light is the only language I trust.</blockquote>
    </section>

    <section class="section selected">
      <div class="wrap">
        ${head("03 — Selected works", "A few frames <em>worth the wait.</em>", ["#/photography", "See the full archive"])}
        ${gallery(sel)}
      </div>
    </section>

    <section class="section section--alt services-ov">
      <div class="wrap">
        ${head("04 — Services", "How we can <em>work together.</em>", ["#/services", "All services"])}
        <ol class="slist" data-stagger>
          ${window.SERVICES.map(
            (s, i) => `<li class="slist__row" data-reveal style="--i:${i % 4}"><a href="#/services" data-service="${s.id}">
            <span class="slist__n">${pad(i + 1)}</span><span class="slist__t">${esc(s.title)}</span><span class="slist__d">${esc(s.short)}</span><span class="slist__a">${ARROW}</span>
          </a></li>`
          ).join("")}
        </ol>
      </div>
    </section>
    ${cta()}`;
    return { title: `${S.name} — ${S.role}`, desc: `${S.name} is a photographer and cinematographer in ${S.location}. Cinematic portraits, weddings, editorials, music videos, short films and commercials.`, html };
  }

  function cta() {
    return `<section class="section section--ivory cta">
      <div class="wrap">
        ${label("Collaborate", "label--dark")}
        <h2 class="cta__title" data-split>Let's make something <em>worth remembering.</em></h2>
        <div class="cta__row" data-reveal>
          <a class="btn btn--gold" href="#/contact" data-magnetic><span>Start a project</span>${ARROW}</a>
          <a class="cta__mail" href="mailto:${esc(S.email)}">${esc(S.email)}</a>
        </div>
      </div>
    </section>`;
  }

  /* -------------------------------------------------------- PHOTOGRAPHY */
  function photography(param) {
    const cats = catsOf("photography");
    const lead = "Nine disciplines, one way of seeing: patient, tactile and attentive to the hour. Choose a category below, or scroll through the full archive.";
    const sections = cats
      .map((c, i) => {
        const projs = projectsIn(c.id);
        const items = projs.flatMap(projectImages);
        return `<section class="cat" id="cat-${c.id}" data-cat-section="${c.id}">
        <div class="cat__cover" data-parallax-wrap>
          ${img({ src: c.cover, w: 1600, h: 900 }, `${c.title} — cover image`, { sizes: "100vw" }).replace("<img", '<img data-parallax="12"')}
          <div class="cat__cover-text wrap">
            <span class="cat__num">${pad(i + 1)}</span>
            <h2 class="cat__title" data-split>${esc(c.title)}</h2>
            <p class="cat__short">${esc(c.short)}</p>
          </div>
        </div>
        <div class="wrap cat__body">
          <p class="cat__desc" data-reveal>${esc(c.description)}</p>
          <div class="cat__projects" data-reveal>
            ${label("Case studies")}
            ${projs.length ? `<ul>${projs.map((p) => `<li><a href="${pHref(p)}"><span>${esc(p.title)}</span><em>${p.year}</em>${ARROW}</a></li>`).join("")}</ul>` : emptyNote("New work arriving soon.")}
          </div>
        </div>
        <div class="wrap">${items.length ? gallery(items) : ""}</div>
      </section>`;
      })
      .join("");
    const html = pageHead("Photography — 09 disciplines", "Photo<em>graphy</em>", lead) + catNav(cats, "photography") + sections + cta();
    return { title: `Photography — ${S.name}`, desc: "Portrait, street, wedding, event, fashion, travel, conceptual, lifestyle and product photography by " + S.name + ".", html, scrollTo: param ? "cat-" + param : null };
  }

  /* ------------------------------------------------------ CINEMATOGRAPHY */
  function cinematography(param) {
    const cats = catsOf("cinematography");
    const lead = "Music videos, short films, commercials and documentaries — each one photographed to serve its story. Hover a film to preview, or open it for the full case study.";
    const sections = cats
      .map((c, i) => {
        const projs = projectsIn(c.id);
        return `<section class="cat cat--cine" id="cat-${c.id}" data-cat-section="${c.id}">
        <div class="wrap">
          <header class="cinehead">
            <span class="cat__num">${pad(i + 1)}</span>
            <div><h2 class="cat__title" data-split>${esc(c.title)}</h2><p class="cat__short">${esc(c.short)}</p></div>
            <p class="cat__desc" data-reveal>${esc(c.description)}</p>
          </header>
          <div class="films">
            ${
              projs.length
                ? projs
                    .map(
                      (p, k) => `<article class="film ${k % 2 ? "film--rev" : ""}">
              <a class="film__media" href="${pHref(p)}" aria-label="Watch ${esc(p.title)}" data-hovervideo>
                <span class="img-reveal" data-img>${thumb(p)}</span>
              </a>
              <div class="film__info" data-reveal>
                <p class="label">${p.year} · ${esc(p.role)}</p>
                <h3 class="film__title"><a href="${pHref(p)}">${esc(p.title)}</a></h3>
                <p class="film__text">${esc(p.overview)}</p>
                <dl class="film__tech">
                  ${["Camera", "Lenses", "Format", "Runtime"].filter((k) => p.production[k]).map((k) => `<div><dt>${k}</dt><dd>${esc(p.production[k])}</dd></div>`).join("")}
                </dl>
                ${linkArrow(pHref(p), "Watch & read the case study")}
              </div>
            </article>`
                    )
                    .join("")
                : emptyNote("New films arriving soon.")
            }
          </div>
        </div>
      </section>`;
      })
      .join("");
    const html = pageHead("Cinematography — 09 formats", "Cinemato<em>graphy</em>", lead) + catNav(cats, "cinematography") + sections + cta();
    return { title: `Cinematography — ${S.name}`, desc: "Music videos, short films, narrative, fashion films, commercials, documentaries and experimental work shot by " + S.name + ".", html, scrollTo: param ? "cat-" + param : null };
  }

  /* ------------------------------------------------------ PROJECT DETAIL */
  const secs = (t) => {
    const parts = String(t || "").split(":").map(Number);
    if (parts.some(isNaN)) return 0;
    return parts.reduce((a, n) => a * 60 + n, 0);
  };
  const fmt = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
    return (h ? h + ":" + pad(m) : m) + ":" + pad(x);
  };

  function player(p) {
    const real = isFile(p.video) || embedUrl(p.video);
    const total = secs(p.production && p.production.Runtime) || 90;
    return `<div class="player" data-player data-video="${esc(p.video)}" data-poster="${esc(p.cover)}" data-total="${total}" data-title="${esc(p.title)}">
      <div class="player__stage">
        ${img({ src: p.cover, w: p.coverW, h: p.coverH }, p.title + " — film poster", { priority: true, sizes: "100vw" })}
      </div>
      <span class="player__bars" aria-hidden="true"><i></i><i></i></span>
      <button class="player__play" type="button" aria-label="Play ${esc(p.title)}">${PLAY}<span>Play film</span></button>
      <div class="player__bar">
        <button class="player__toggle" type="button" aria-label="Play or pause">${PLAY}</button>
        <span class="player__time" aria-hidden="true">0:00 / ${fmt(total)}</span>
        ${real ? "" : `<span class="player__note">Placeholder preview — add a video URL in js/data.js</span>`}
        <button class="player__full" type="button" aria-label="Toggle fullscreen"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg></button>
      </div>
    </div>`;
  }

  function related(p) {
    const same = window.PROJECTS.filter((x) => x.slug !== p.slug && x.category === p.category);
    const type = window.PROJECTS.filter((x) => x.slug !== p.slug && x.type === p.type && x.category !== p.category);
    const other = window.PROJECTS.filter((x) => x.slug !== p.slug && x.type !== p.type && x.title.split(" — ")[0] === p.title.split(" — ")[0]);
    return [...same, ...other, ...type].slice(0, 3);
  }

  function project(slug) {
    const p = projectBySlug(slug);
    if (!p) return notFound();
    const c = catById(p.category);
    const cine = p.type === "cinematography";
    const list = projectsOf(p.type);
    const next = list[(list.findIndex((x) => x.slug === p.slug) + 1) % list.length];
    const meta = [["Year", p.year], ["Role", p.role], ["Location", p.location], p.client ? ["Client", p.client] : null, ["Category", c.title]].filter(Boolean);
    const all = projectImages(p);
    const stillsKey = "g" + ++seq;
    groups[stillsKey] = all.map((it, i) => ({ ...it, _i: i }));

    const media = cine
      ? `<section class="pmedia pmedia--film">${player(p)}</section>`
      : `<section class="pmedia" data-parallax-wrap>
          <button type="button" class="pmedia__btn" data-lb="${stillsKey}" data-i="0" aria-label="View cover image full screen">
            ${img({ src: p.cover, w: p.coverW, h: p.coverH }, p.title + " — cover image", { priority: true, sizes: "100vw" }).replace("<img", '<img data-parallax="10"')}
          </button>
        </section>`;

    const conceptImg = p.gallery[1] || p.gallery[0];
    const storyImg = p.gallery[3] || p.gallery[2] || p.gallery[0];
    const rel = related(p);

    const html = `
    <article class="project" data-type="${p.type}">
      <header class="pthead">
        <div class="wrap">
          <p class="label pthead__crumb"><a href="${cHref(c)}">${typeLabel(p.type)}</a> <span>/</span> <a href="${cHref(c)}">${esc(c.title)}</a></p>
          <h1 class="pthead__title" data-split>${esc(p.title)}</h1>
          <p class="pthead__tag" data-reveal>${esc(p.tagline)}</p>
          <dl class="pmeta" data-reveal>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </div>
      </header>
      ${media}

      <section class="section psec">
        <div class="wrap psplit">
          <div>${label("Overview")}</div>
          <p class="plead" data-reveal>${esc(p.overview)}</p>
        </div>
      </section>

      <section class="section section--ivory psec">
        <div class="wrap psplit psplit--img">
          <div class="psplit__text">
            ${label("Creative concept", "label--dark")}
            <p class="pbody pbody--big" data-reveal>${esc(p.concept)}</p>
          </div>
          ${conceptImg ? `<figure class="psplit__fig"><span class="img-reveal" data-img style="aspect-ratio:${conceptImg.w} / ${conceptImg.h}">${img(conceptImg, conceptImg.caption, { sizes: "(min-width:900px) 40vw, 100vw" })}</span><figcaption>${esc(conceptImg.caption)}</figcaption></figure>` : ""}
        </div>
      </section>

      <section class="section psec">
        <div class="wrap">
          <div class="psplit">
            <div>${label("The story")}</div>
            <p class="pbody" data-reveal>${esc(p.story)}</p>
          </div>
          ${storyImg ? `<figure class="pwide"><span class="img-reveal" data-img style="aspect-ratio:${storyImg.w} / ${storyImg.h}">${img(storyImg, storyImg.caption, { sizes: "100vw" })}</span><figcaption>${esc(storyImg.caption)}</figcaption></figure>` : ""}
        </div>
      </section>

      <section class="section section--alt psec">
        <div class="wrap pcols">
          <div data-reveal>
            ${label("My role")}
            <ul class="plist">${p.responsibilities.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          </div>
          <div data-reveal style="--i:1">
            ${label("Production details")}
            <dl class="pdl">${Object.entries(p.production).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          </div>
          ${
            p.credits.length
              ? `<div data-reveal style="--i:2">${label("Credits")}<dl class="pdl">${p.credits.map((c) => `<div><dt>${esc(c.role)}</dt><dd>${esc(c.name)}</dd></div>`).join("")}</dl></div>`
              : ""
          }
        </div>
      </section>

      <section class="section psec">
        <div class="wrap">
          ${head(cine ? "Production stills" : "Full gallery", cine ? "Frames from <em>the film.</em>" : "The <em>full series.</em>")}
          ${gallery(all)}
        </div>
      </section>

      <section class="section section--alt psec">
        <div class="wrap">
          ${head("Related work", "Keep <em>exploring.</em>")}
          <div class="related">
            ${rel
              .map(
                (r) => `<a class="rcard" href="${pHref(r)}">
              <span class="img-reveal" data-img style="aspect-ratio:16 / 10">${img({ src: r.cover, w: r.coverW, h: r.coverH }, r.title, { sizes: "(min-width:900px) 30vw, 100vw" })}</span>
              <span class="label">${esc(chipLabel(catById(r.category)))} · ${r.year}</span><h3>${esc(r.title)}</h3>
            </a>`
              )
              .join("")}
          </div>
          <a class="pnext" href="${pHref(next)}" data-magnetic>
            <span class="label">Next ${cine ? "film" : "project"}</span>
            <span class="pnext__t">${esc(next.title)}</span>${ARROW_R}
          </a>
        </div>
      </section>
    </article>`;
    return { title: `${p.title} — ${c.title} — ${S.name}`, desc: p.overview, image: p.cover, html };
  }

  /* -------------------------------------------------------------- ABOUT */
  function about() {
    const A = window.ABOUT;
    const html = `
    ${pageHead("About", `Hello, I'm <em>${esc(S.name.split(" ")[0])}.</em>`, esc(S.role) + " based in " + esc(S.location) + ".")}
    <section class="section about">
      <div class="wrap about__grid">
        <aside class="about__aside">
          <figure class="about__portrait">
            <span class="img-reveal" data-img style="aspect-ratio:4 / 5">${img({ src: A.portrait, w: 1000, h: 1250 }, "Portrait of " + S.name, { priority: true, sizes: "(min-width:900px) 40vw, 100vw" })}</span>
            <figcaption>${esc(S.name)} — ${esc(S.location)}, 2026</figcaption>
          </figure>
        </aside>
        <div class="about__main">
          <div class="ablock">
            ${label("Introduction")}
            ${A.intro.map((t, i) => `<p class="${i === 0 ? "plead" : "pbody"}" data-reveal>${esc(t)}</p>`).join("")}
          </div>
          <div class="ablock">
            ${label("My creative journey")}
            <ol class="timeline">${A.journey.map((j) => `<li data-reveal><span class="timeline__y">${esc(j.year)}</span><div><h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></div></li>`).join("")}</ol>
          </div>
          <div class="ablock ablock--two">
            <div data-reveal>${label("Photography experience")}<p class="pbody">${esc(A.photographyExperience)}</p></div>
            <div data-reveal style="--i:1">${label("Cinematography experience")}<p class="pbody">${esc(A.cinematographyExperience)}</p></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--ivory philosophy">
      <div class="wrap">
        ${label("Artistic philosophy", "label--dark")}
        <blockquote class="philosophy__q" data-scrub-words>${esc(A.philosophy)}</blockquote>
      </div>
    </section>

    <section class="section approach">
      <div class="wrap">
        ${head("Creative approach", "From idea to <em>final frame.</em>")}
        <ol class="steps">${A.approach.map((s, i) => `<li data-reveal style="--i:${i}"><span class="steps__n">${pad(i + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
      </div>
    </section>

    <section class="section section--alt gear">
      <div class="wrap gear__grid">
        <figure class="gear__fig"><span class="img-reveal" data-img style="aspect-ratio:4 / 5">${img({ src: A.studio, w: 1500, h: 1000 }, "The studio in morning light", { sizes: "(min-width:900px) 40vw, 100vw" })}</span><figcaption>The studio, 7 am</figcaption></figure>
        <div>
          ${head("Equipment & tools", "What's in <em>the bag.</em>")}
          <div class="gear__lists">
            ${A.equipment.map((g, i) => `<div data-reveal style="--i:${i % 2}">${label(esc(g.group))}<ul class="plist plist--tight">${g.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="section achieve">
      <div class="wrap achieve__grid">
        <div>
          ${head("Experience & achievements", "Recognition, <em>quietly.</em>")}
          <ul class="alist">${A.achievements.map((a) => `<li data-reveal><span>${esc(a.year)}</span><p>${esc(a.title)}</p></li>`).join("")}</ul>
        </div>
        <div>
          ${label("Collaborations")}
          <ul class="collabs">${A.collaborations.map((c, i) => `<li data-reveal style="--i:${i % 4}">${esc(c)}</li>`).join("")}</ul>
          <figure class="achieve__fig"><span class="img-reveal" data-img style="aspect-ratio:16 / 9">${img({ src: A.set, w: 1600, h: 900 }, "On set at dusk", { sizes: "(min-width:900px) 40vw, 100vw" })}</span><figcaption>On set, last light</figcaption></figure>
        </div>
      </div>
    </section>
    ${cta()}`;
    return { title: `About — ${S.name}`, desc: `About ${S.name}: creative journey, philosophy, approach, equipment and collaborations.`, html };
  }

  /* ----------------------------------------------------------- SERVICES */
  const SERVICE_TYPE = { portrait: "Portrait session", event: "Event coverage", wedding: "Wedding", cinematography: "Cinematography / DoP", "music-video": "Music video", "short-film": "Short film", commercial: "Commercial / brand film", "creative-direction": "Creative direction" };

  function services() {
    const html = `
    ${pageHead("Services", "Ways to <em>collaborate.</em>", "From a single portrait session to a full production, every project begins with a conversation about what the work is for. Here is how I can help.")}
    <section class="section services">
      <div class="wrap">
        <ol class="svc">
          ${window.SERVICES.map(
            (s, i) => `<li class="svc__row" id="svc-${s.id}">
            <span class="svc__n">${pad(i + 1)}</span>
            <h2 class="svc__t" data-reveal>${esc(s.title)}</h2>
            <p class="svc__d" data-reveal style="--i:1">${esc(s.short)}</p>
            <ul class="svc__list" data-reveal style="--i:2">${s.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            <a class="link-arrow svc__a" href="#/contact?service=${s.id}" data-magnetic><span>Enquire</span>${ARROW}</a>
          </li>`
          ).join("")}
        </ol>
      </div>
    </section>
    <section class="section section--ivory cta">
      <div class="wrap">
        ${label("Collaboration inquiry", "label--dark")}
        <h2 class="cta__title" data-split>Have a project <em>in mind?</em></h2>
        <div class="cta__row" data-reveal>
          <a class="btn btn--gold" href="#/contact" data-magnetic><span>Send a collaboration inquiry</span>${ARROW}</a>
          <a class="cta__mail" href="mailto:${esc(S.email)}">${esc(S.email)}</a>
        </div>
      </div>
    </section>`;
    return { title: `Services — ${S.name}`, desc: "Portrait, event, wedding photography; cinematography, music videos, short films, commercial production and creative direction.", html };
  }

  /* ------------------------------------------------------------ CONTACT */
  function contact(query) {
    const pre = SERVICE_TYPE[query.service] || "";
    const opts = (arr, sel) => arr.map((o) => `<option value="${esc(o)}"${o === sel ? " selected" : ""}>${esc(o)}</option>`).join("");
    const html = `
    <section class="section contact">
      <div class="wrap contact__grid">
        <div class="contact__intro">
          ${label("Contact", "phead__label")}
          <h1 class="phead__title" data-split>Let's work <em>together.</em></h1>
          <p class="plead" data-reveal>I'm always interested in projects with a clear point of view — from intimate portrait series to full film productions. Tell me about yours, and I'll reply within two working days.</p>
          <p class="pbody" data-reveal>Now booking from January 2027. Earlier dates are sometimes possible for shorter shoots.</p>
          <ul class="contact__list" data-reveal>
            <li>${label("Email")}<a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>
            <li>${label("Phone")}<a href="tel:${esc(S.phone.replace(/[^+\d]/g, ""))}">${esc(S.phone)}</a></li>
            <li>${label("Studio")}<span>${esc(S.location)}</span></li>
          </ul>
          <div class="contact__social" data-reveal>
            ${label("Follow the work")}
            <ul>${Object.entries(S.social).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}${ARROW}</a></li>`).join("")}
              <li><a href="mailto:${esc(S.email)}">Email${ARROW}</a></li></ul>
          </div>
        </div>

        <div class="contact__formwrap" data-reveal>
          <form class="form" id="contactForm" novalidate>
            <div class="field"><input id="f-name" name="name" type="text" placeholder=" " autocomplete="name" required><label for="f-name">Your name</label><span class="field__err" aria-live="polite"></span></div>
            <div class="field"><input id="f-email" name="email" type="email" placeholder=" " autocomplete="email" required><label for="f-email">Email address</label><span class="field__err" aria-live="polite"></span></div>
            <div class="field field--select"><select id="f-type" name="type" required><option value="" disabled${pre ? "" : " selected"}></option>${opts(window.PROJECT_TYPES, pre)}</select><label for="f-type">Project type</label><span class="field__err" aria-live="polite"></span></div>
            <div class="field field--select"><select id="f-budget" name="budget"><option value="">Prefer to discuss</option>${opts(window.BUDGETS.slice(1))}</select><label for="f-budget">Budget range <small>(optional)</small></label></div>
            <div class="field"><textarea id="f-msg" name="details" rows="5" placeholder=" " required minlength="20"></textarea><label for="f-msg">Project details</label><span class="field__err" aria-live="polite"></span></div>
            <div class="hp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
            <div class="form__foot">
              <button class="btn btn--gold" type="submit" data-magnetic><span>Send inquiry</span>${ARROW}</button>
              <p class="form__status" role="status" aria-live="polite"></p>
            </div>
          </form>
          <div class="form__done" hidden>
            <h2 class="h2">Thank <em>you.</em></h2>
            <p class="plead" data-done-msg></p>
            <button class="link-arrow" type="button" data-again><span>Send another inquiry</span>${ARROW}</button>
          </div>
        </div>
      </div>
    </section>`;
    return { title: `Contact — ${S.name}`, desc: `Start a project with ${S.name}. Collaboration inquiries for photography, cinematography, music videos and commercial production.`, html, init: initContact };
  }

  function initContact(root) {
    const form = U.$("#contactForm", root);
    if (!form) return;
    const done = U.$(".form__done", root);
    const status = U.$(".form__status", form);
    const submitBtn = U.$("button[type=submit]", form);
    const validators = {
      name: (v) => (v.trim().length < 2 ? "Please tell me your name." : ""),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
      type: (v) => (v ? "" : "Please choose a project type."),
      details: (v) => (v.trim().length < 20 ? "A few more details, please — at least 20 characters." : ""),
    };
    const check = (el) => {
      const fn = validators[el.name];
      if (!fn) return true;
      const msg = fn(el.value);
      const f = el.closest(".field");
      f.classList.toggle("is-error", !!msg);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      const err = U.$(".field__err", f);
      if (err) err.textContent = msg;
      return !msg;
    };
    U.$$("input,select,textarea", form).forEach((el) => {
      el.addEventListener("blur", () => check(el));
      el.addEventListener("input", () => el.closest(".field").classList.contains("is-error") && check(el));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fields = U.$$("input,select,textarea", form).filter((el) => validators[el.name]);
      const ok = fields.map(check).every(Boolean);
      if (!ok) {
        status.textContent = "Please fix the highlighted fields.";
        const bad = fields.find((el) => el.getAttribute("aria-invalid") === "true");
        bad && bad.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      if (data.website) return; // honeypot
      status.textContent = "";
      submitBtn.disabled = true;
      let msg;
      try {
        if (S.formEndpoint) {
          const res = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
          if (!res.ok) throw new Error("Request failed");
          msg = "Your inquiry is on its way. I'll reply to " + data.email + " within two working days.";
        } else {
          const body = `Name: ${data.name}\nEmail: ${data.email}\nProject type: ${data.type}\nBudget: ${data.budget || "—"}\n\n${data.details}`;
          window.location.href = `mailto:${S.email}?subject=${encodeURIComponent("Inquiry — " + data.type)}&body=${encodeURIComponent(body)}`;
          msg = "Your email app should now be open with the inquiry ready to send. If nothing opened, write to me directly at " + S.email + ".";
        }
      } catch (err) {
        submitBtn.disabled = false;
        status.textContent = "Something went wrong sending the form. Please email " + S.email + " directly.";
        return;
      }
      submitBtn.disabled = false;
      form.hidden = true;
      done.hidden = false;
      U.$("[data-done-msg]", done).textContent = msg;
      form.reset();
      done.querySelector("[data-again]").focus();
    });
    U.$("[data-again]", done).addEventListener("click", () => {
      done.hidden = true;
      form.hidden = false;
      U.$("#f-name", form).focus();
    });
  }

  /* ----------------------------------------------------------- 404 + misc */
  function notFound() {
    return {
      title: `Not found — ${S.name}`,
      desc: "Page not found.",
      html: `<section class="section phead"><div class="wrap"><p class="label">404</p><h1 class="phead__title" data-split>This frame <em>is empty.</em></h1><p class="phead__lead">The page you are looking for does not exist.</p>${linkArrow("#/", "Back to the beginning")}</div></section>`,
    };
  }

  /* ------------------------------------------------------------- PLAYER */
  function initPlayers(root) {
    U.$$("[data-player]", root).forEach((el) => {
      const stage = U.$(".player__stage", el);
      const playBtn = U.$(".player__play", el);
      const toggle = U.$(".player__toggle", el);
      const timeEl = U.$(".player__time", el);
      const full = U.$(".player__full", el);
      const src = el.dataset.video;
      const total = +el.dataset.total || 90;
      let mode = "demo", started = false, playing = false, t = 0, timer = null, media = null;

      const setPlaying = (on) => {
        playing = on;
        el.classList.toggle("is-playing", on);
        toggle.setAttribute("aria-label", on ? "Pause" : "Play");
        toggle.classList.toggle("is-on", on);
      };
      const tick = () => {
        t = (t + 1) % (total + 1);
        timeEl.textContent = `${fmt(t)} / ${fmt(total)}`;
      };

      const start = () => {
        if (started) return;
        started = true;
        el.classList.add("is-started");
        if (U.isFile(src)) {
          mode = "file";
          media = document.createElement("video");
          media.src = src;
          media.controls = true;
          media.playsInline = true;
          media.autoplay = true;
          media.poster = el.dataset.poster;
          media.className = "player__media";
          media.setAttribute("aria-label", el.dataset.title);
          stage.appendChild(media);
          media.addEventListener("play", () => setPlaying(true));
          media.addEventListener("pause", () => setPlaying(false));
          media.addEventListener("timeupdate", () => (timeEl.textContent = `${fmt(media.currentTime)} / ${fmt(media.duration || total)}`));
          media.play().catch(() => {});
        } else if (U.embedUrl(src)) {
          mode = "embed";
          media = document.createElement("iframe");
          media.src = U.embedUrl(src);
          media.allow = "autoplay; fullscreen; picture-in-picture";
          media.allowFullscreen = true;
          media.title = el.dataset.title;
          media.className = "player__media";
          stage.appendChild(media);
          setPlaying(true);
        } else {
          setPlaying(true);
          timer = setInterval(() => playing && tick(), 1000);
        }
      };
      const toggleMedia = () => {
        if (!started) return start();
        if (mode === "file") return media.paused ? media.play() : media.pause();
        if (mode === "demo") setPlaying(!playing);
      };
      playBtn.addEventListener("click", start);
      toggle.addEventListener("click", toggleMedia);
      full.addEventListener("click", () => {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el);
      });
      el._destroy = () => timer && clearInterval(timer);
    });
  }

  window.Views = { home, photography, cinematography, project, about, services, contact, notFound, initPlayers, SERVICE_TYPE };
})();
