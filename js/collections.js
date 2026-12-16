// ===== Collections (no need to edit): Season collection, New arrivals and all categories on the home page; the links at the top and the social slider on every page =====
// What to show is set in js/seasons.js, js/newarrival.js, js/social.js and js/feature.js.
(function() {
    const K = window.KM,
        C = K.C,
        $ = K.$,
        el = K.el,
        F = window.FEATURES || {};
    const phone = window.matchMedia("(max-width: 760px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();
    const absUrl = (src) => new URL(src, document.baseURI).href;

    // ---------- big pictures: exactly as tall as the hero ----------
    const hero = document.querySelector(".hero");
    const banners = [];
    const syncHeights = () => {
        if (!hero) return;
        const h = hero.offsetHeight;
        if (!h) return; // hero not visible: keep the CSS height
        banners.forEach((b) => { b.style.minHeight = h + "px"; });
    };
    if (hero && "ResizeObserver" in window) new ResizeObserver(syncHeights).observe(hero);
    window.addEventListener("resize", syncHeights);
    window.addEventListener("load", syncHeights);

    const probe = (src) => new Promise((done) => { // is the picture file really there?
        if (!src) return done(false);
        const im = new Image();
        im.onload = () => done(true);
        im.onerror = () => done(false);
        im.src = src;
    });

    // tone: "new" or "season"; dir: 1 = picture slides in from the right, -1 = from the left
    function banner(cfg, tone, dir) {
        const pic = el("div", { class: "xban-img", "aria-hidden": "true" });
        const text = cfg.overlay === false ? null : el("div", { class: "wrap" },
            el("div", { class: "xban-in" },
                cfg.title ? el("h2", {}, cfg.title) : null,
                cfg.text ? el("p", {}, cfg.text) : null,
                cfg.button ? el("div", { class: "xban-cta" }, el("a", { class: "btn", href: cfg.link || "#" }, cfg.button)) : null));
        const b = el("section", { class: "xban xban-" + tone, id: "ban-" + tone, "aria-label": cfg.title || "Collection" }, pic, text);
        b.style.setProperty("--dir", String(dir));
        probe(cfg.image).then((ok) => { if (ok) pic.style.setProperty("--d", "url('" + absUrl(cfg.image) + "')"); });
        probe(cfg.mobileImage).then((ok) => { if (ok) pic.style.setProperty("--m", "url('" + absUrl(cfg.mobileImage) + "')"); });
        banners.push(b);
        if ("IntersectionObserver" in window) { // the picture slides in the first time it scrolls into view
            b.classList.add("pre");
            const io = new IntersectionObserver((en) => {
                if (en.some((e) => e.isIntersecting)) {
                    b.classList.remove("pre");
                    io.disconnect();
                }
            }, { threshold: 0.18 });
            io.observe(b);
        }
        requestAnimationFrame(syncHeights);
        return b;
    }

    // ---------- a titled slider with arrows, a progress line and (on laptops) gentle auto-sliding ----------
    function shell(o) {
        const track = el("div", { class: "track xtrack " + (o.cls || "") });
        const bar = el("span");
        const prog = el("div", { class: "xprog", "aria-hidden": "true" }, bar);
        const arrows = el("div", { class: "arrows" },
            el("button", { type: "button", "aria-label": "Previous", onclick: () => move(-1) }, "\u2039"),
            el("button", { type: "button", "aria-label": "Next", onclick: () => move(1) }, "\u203A"));
        const head = el("div", { class: "xhead" },
            el("div", {}, el("h2", {}, o.title), o.sub ? el("p", {}, o.sub) : null),
            el("div", { class: "xctl" }, o.moreHref ? el("a", { class: "xmore", href: o.moreHref }, o.moreText || "View all") : null, arrows));
        const box = el("section", { class: "xsec xcol " + (o.sec || ""), id: o.id || null }, el("div", { class: "wrap" }, head, track, prog, o.after || null));

        function move(d) {
            const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
            const start = track.scrollLeft <= 5;
            if (d > 0 && end) track.scrollTo({ left: 0, behavior: "smooth" });
            else if (d < 0 && start) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
            else track.scrollBy({ left: d * track.clientWidth * 0.8, behavior: "smooth" });
        }

        function update() {
            const sw = track.scrollWidth,
                cw = track.clientWidth;
            const can = sw > cw + 4;
            prog.hidden = !can;
            arrows.hidden = !can;
            if (!can) return;
            const w = cw / sw,
                max = sw - cw,
                p = max ? track.scrollLeft / max : 0;
            bar.style.width = (w * 100) + "%";
            bar.style.transform = "translateX(" + (p * (1 - w) / w * 100) + "%)";
        }
        let tick = 0;
        track.addEventListener("scroll", () => {
            if (!tick) tick = requestAnimationFrame(() => {
                tick = 0;
                update();
            });
        }, { passive: true });
        window.addEventListener("resize", update);

        let paused = false,
            seen = false;
        ["pointerenter", "pointerdown", "focusin"].forEach((t) => box.addEventListener(t, () => { paused = true; }));
        ["pointerleave", "pointercancel", "focusout"].forEach((t) => box.addEventListener(t, () => { paused = false; }));
        box.addEventListener("touchend", () => setTimeout(() => { paused = false; }, 4000), { passive: true });
        if ("IntersectionObserver" in window) new IntersectionObserver((en) => { seen = en[0].isIntersecting; }).observe(box);
        if (o.auto > 0 && !calm) setInterval(() => { if (!paused && seen && !document.hidden && !phone.matches) move(1); }, o.auto * 1000);

        return {
            box,
            track,
            set(nodes) {
                track.replaceChildren(...nodes);
                track.scrollLeft = 0;
                requestAnimationFrame(update);
            },
            update
        };
    }

    const skeletons = () => [0, 1, 2, 3].map(() => el("div", { class: "skel" }));
    // run fill() once products are ready, and again whenever fresher data arrives
    function whenProducts(fill, fail) {
        K.loadProducts().then(() => {
            fill();
            const before = K.onFresh;
            K.onFresh = () => {
                if (before) before();
                fill();
            };
        }).catch(fail || (() => {}));
    }

    // each entry in ids can be "P001", or { id: "P001", colour: "White" }, or ["P001", "White"]
    function resolve(ids) {
        return (ids || []).map((x) => {
            const obj = x && typeof x === "object" && !Array.isArray(x);
            const id = Array.isArray(x) ? x[0] : obj ? x.id : x;
            const want = Array.isArray(x) ? x[1] : obj ? (x.colour || x.color) : "";
            const p = K.find(String(id == null ? "" : id).trim());
            if (!p) return null;
            const colour = want ? (p.colours || []).find((c) => norm(c) === norm(want)) : ""; // must be a colour this shawl really has
            return { p, colour: colour || "" };
        }).filter(Boolean);
    }

    // ---------- the season (set in js/seasons.js): its name is used in every text ----------
    const SEASON = (() => {
        const c = Object.assign({}, window.SEASON || {});
        const name = String(c.name || "Winter").trim();
        ["title", "text", "button", "sliderTitle", "navLabel", "moreText"].forEach((k) => {
            if (typeof c[k] === "string") c[k] = c[k].replace(/\{season\}/gi, name);
        });
        c.name = name;
        if (!c.title) c.title = "New " + name + " Collection";
        if (!c.navLabel) c.navLabel = name + " Collection";
        if (!c.sliderTitle) c.sliderTitle = name + " shawls";
        return c;
    })();

    // ---------- Season collection / New arrivals: picture + slider ----------
    function collection(cfg, host, tone, dir, id, fallback, badge) {
        if (!host || !cfg || cfg.show === false) return;
        const s = shell({ id, title: cfg.sliderTitle || cfg.title || "", moreHref: cfg.moreLink, moreText: cfg.moreText, auto: cfg.autoSlideSeconds, sec: "xcol-" + tone });
        s.set(skeletons());
        host.append(banner(cfg, tone, dir), s.box);
        whenProducts(() => {
            let list = resolve(cfg.ids);
            if (!list.length) list = fallback(cfg).map((p) => ({ p, colour: "" }));
            list = list.slice(0, cfg.howMany || 12);
            s.box.hidden = !list.length;
            s.set(list.map((x, i) => {
                const card = K.card(x.p, i, false, x.colour);
                const ph = card.querySelector(".ph");
                if (badge && ph && x.p.stock > 0) ph.append(el("span", { class: "tag new" }, badge));
                return card;
            }));
        }, () => { s.box.hidden = true; });
    }
    const newest = () => K.products.slice().reverse().filter((p) => p.stock > 0);
    const seasonFallback = (cfg) => {
        if (cfg.category) return K.products.filter((p) => norm(p.category) === norm(cfg.category));
        let re = null;
        try { re = cfg.keywords ? new RegExp(cfg.keywords, "i") : null; } catch (e) { re = null; }
        return re ? K.products.filter((p) => p.stock > 0 && re.test([p.name, p.category, p.description].join(" "))) : [];
    };
    // top to bottom on the home page: season first, then new arrivals
    collection(SEASON, $("homeSeason"), "season", -1, "season-list", seasonFallback, "");
    collection(window.NEW_ARRIVALS, $("homeNew"), "new", 1, "new-arrivals", newest, "New");

    // ---------- ALL categories, shown as boxes (no slider) ----------
    (function categories() {
        const host = $("homeCats"),
            cfg = F.categories || {};
        if (!host || cfg.show === false) return;
        const grid = el("div", { class: "catgrid" }, skeletons());
        const box = el("section", { class: "xsec xcats", id: "categories" }, el("div", { class: "wrap" },
            el("div", { class: "xhead" },
                el("div", {}, el("h2", {}, cfg.title || "Shop by category"), cfg.text ? el("p", {}, cfg.text) : null),
                el("div", { class: "xctl" }, el("a", { class: "xmore", href: "shop.html?cat=All" }, "View all shawls"))),
            grid));
        host.append(box);
        whenProducts(() => {
            const names = [...new Set(K.products.map((p) => p.category).filter(Boolean))];
            box.hidden = !names.length;
            grid.replaceChildren(...names.map((c, i) => {
                const list = K.products.filter((p) => p.category === c);
                const first = list.find((p) => p.images && p.images[0]) || list[0];
                return el("a", { class: "catbox", href: "shop.html?cat=" + encodeURIComponent(c), style: "--i:" + i },
                    K.img(first.images && first.images[0], c, false, true),
                    el("span", { class: "catname" }, el("strong", {}, c), el("small", {}, list.length + (list.length === 1 ? " item" : " items"))));
            }));
        }, () => { box.hidden = true; });
    })();

    // ---------- links at the top of every page: [Season] Collection, New Arrivals, Featured Products ----------
    (function topbar() {
        if ((F.topbar || {}).show === false) return;
        const bar = document.querySelector(".top .bar");
        if (!bar) return;
        const home = !!$("homeNew"); // on the home page a plain #link just scrolls; elsewhere it opens the home page there
        const NA = window.NEW_ARRIVALS || {},
            FE = F.featured || {};
        const items = [];
        if (SEASON.show !== false) items.push({ id: "ban-season", label: SEASON.navLabel, cls: "qs" });
        if (NA.show !== false) items.push({ id: "ban-new", label: NA.navLabel || "New Arrivals" });
        if (FE.show !== false) items.push({ id: "featured", label: FE.navLabel || "Featured Products" });
        if (!items.length) return;
        bar.after(el("nav", { class: "qbar", "aria-label": "Collections" }, el("div", { class: "wrap qinner" },
            items.map((i) => el("a", { class: i.cls || "", href: (home ? "" : "index.html") + "#" + i.id }, i.label)))));
    })();

    // coming from another page to index.html#ban-season: sections are built after the page loads, so scroll once they exist
    const jump = ["ban-season", "ban-new", "featured", "new-arrivals", "season-list", "categories", "social"];
    if (location.hash && jump.includes(location.hash.slice(1))) {
        K.loadProducts().then(() => setTimeout(() => {
            const t = document.getElementById(location.hash.slice(1));
            if (t) t.scrollIntoView();
        }, 350)).catch(() => {});
    }

    // ---------- social media slider (needs no products) ----------
    (function social() {
        const cfg = window.SOCIAL || {};
        if (cfg.show === false) return;
        let host = $("homeSocial"); // the home page has a slot; every other page gets one just above the footer
        if (!host) {
            const foot = document.querySelector("footer");
            if (!foot) return;
            host = el("div", { id: "homeSocial" });
            foot.before(host);
        }
        const links = Object.assign({}, (F.footer || {}).social, C.WHATSAPP ? { whatsapp: K.wa(K.hello) } : {});
        const NAME = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", whatsapp: "WhatsApp" };
        const BLURB = {
            instagram: "New shawls and styling ideas, first.",
            facebook: "Offers and updates from the store.",
            tiktok: "Watch our shawls in motion.",
            youtube: "Videos from the collection.",
            whatsapp: "Ask about size, colour or an order."
        };
        const posts = (cfg.posts || []).filter((p) => p && p.image);
        let tiles, more = null;
        if (posts.length) {
            tiles = posts.map((p) => {
                const pf = norm(p.platform);
                const href = p.link || links[pf] || "#";
                return el("a", { class: "stile", href, target: "_blank", rel: "noopener", "aria-label": (NAME[pf] || "Social") + (p.caption ? ": " + p.caption : "") },
                    K.img(p.image, p.caption || "", false),
                    NAME[pf] && K.hasIcon(pf) ? el("span", { class: "sbadge" }, K.icon(pf)) : null,
                    p.caption ? el("span", { class: "scap" }, p.caption) : null);
            });
            const row = Object.keys(NAME).filter((n) => links[n]);
            if (row.length) more = el("div", { class: "xfollow" }, row.map((n) => el("a", { href: links[n], target: "_blank", rel: "noopener", "aria-label": "Follow us on " + NAME[n] }, K.icon(n), el("span", {}, NAME[n]))));
        } else {
            tiles = Object.keys(NAME).filter((n) => links[n]).map((n) =>
                el("a", { class: "sfollow", href: links[n], target: "_blank", rel: "noopener" },
                    K.icon(n), el("h3", {}, NAME[n]), el("p", {}, BLURB[n]),
                    el("span", { class: "btn outline" }, n === "whatsapp" ? "Chat with us" : "Follow")));
        }
        if (!tiles.length) return;
        const s = shell({ id: "social", title: cfg.title || "Follow " + C.NAME, sub: cfg.text, cls: "strack" + (posts.length ? " strack-posts" : ""), sec: "xsocial", auto: cfg.autoSlideSeconds == null ? 5 : cfg.autoSlideSeconds, after: more });
        s.set(tiles);
        host.append(s.box);
    })();
})();