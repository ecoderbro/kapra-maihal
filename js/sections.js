// ===== Builds the sections from js/feature.js and js/policies.js (no need to edit) =====
(function() {
    const K = window.KM, el = K.el, $ = K.$, F = window.FEATURES || {};
    const on = (s) => s && s.show !== false;
    const pic = (src, alt, cls) => src ? el("img", { src, alt: alt || "", class: cls, loading: "lazy", onerror: (e) => e.target.remove() }) : null;
    const sec = (cls, title, ...kids) => el("section", { class: "xsec " + cls }, el("div", { class: "wrap" }, title ? el("h2", {}, title) : null, ...kids));
    // small pictures for the "Why shop" and "How ordering works" boxes. In js/feature.js write icon: "card" (or swap, shield, chat, bag, form, phone, box). Leave it out for no picture.
    const PIC = {
        card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
        swap: '<path d="M4 8h15m-3-3 3 3-3 3M20 16H5m3-3-3 3 3 3"/>',
        shield: '<path d="M12 3l7 3v5c0 4.500-3 8.200-7 10-4-1.800-7-5.500-7-10V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>',
        chat: '<path d="M4 5h16v11H10l-4 3.500V16H4z"/><path d="M8 9.500h8M8 12.500h5"/>',
        bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
        form: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.500 12h7M8.500 16h5"/>',
        phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="m9.800 12.200 1.800 1.800 3-3.400"/>',
        box: '<path d="M3.500 7.500 12 3l8.500 4.500v9L12 21l-8.500-4.500z"/><path d="M3.500 7.500 12 12l8.500-4.500M12 12v9"/>'
    };
    const ico = (n) => {
        if (!n || !PIC[n]) return null;
        const s = el("span", { class: "xico", "aria-hidden": "true" });
        s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + PIC[n] + "</svg>";
        return s;
    };
    const cards = (tag, list) => el(tag, { class: "xlist" }, (list || []).map((i) => el(tag === "ol" ? "li" : "div", {}, ico(i.icon), el("h3", {}, i.title), el("p", {}, i.text))));

    const hasBank = (window.BANK_ACCOUNTS || []).some((a) => a && String(a.number || "").trim());
    if (on(F.announcement) && !(F.announcement.needsBank && !hasBank)) document.body.prepend(el("a", { class: "announce", href: F.announcement.link || "#" }, F.announcement.text));

    // ----- back to top button -----
    const up = el("button", { type: "button", class: "totop", "aria-label": "Back to top", onclick: () => window.scrollTo({ top: 0, behavior: "smooth" }) }, "↑");
    document.body.appendChild(up);
    const upShow = () => up.classList.toggle("show", window.scrollY > 700);
    window.addEventListener("scroll", upShow, { passive: true });
    upShow();

    // ----- category dropdown in the header -----
    const C = K.C, shopLink = document.querySelector('.nav a[href="shop.html"]');
    const names = () => [...new Set(K.products.map((p) => p.category).filter(Boolean))];
    const inCat = (c) => K.products.filter((p) => p.category === c);
    const catUrl = (c) => "shop.html?cat=" + encodeURIComponent(c);
    const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
    const panel = el("div", { class: "mega", id: "mega", hidden: "hidden" });
    const toggle = el("button", { type: "button", class: "megabtn" + (shopLink.classList.contains("on") ? " on" : ""), "aria-expanded": "false", "aria-controls": "mega" }, "Shop ▾");
    shopLink.replaceWith(toggle);
    document.querySelector(".top").append(panel);

    // ----- currency button at the very top (PKR / US dollar). Rate is USD_RATE in js/config.js -----
    if (K.rate() > 0) {
        const mk = (c, label) => el("button", { type: "button", class: "cur" + (K.cur() === c ? " on" : ""), "data-cur": c, "aria-pressed": String(K.cur() === c), onclick: () => K.setCur(c) }, label);
        document.querySelector(".top").before(el("div", { class: "curbar" }, el("div", { class: "wrap" },
            el("span", {}, "Currency"),
            el("div", { class: "curswitch", role: "group", "aria-label": "Choose currency" }, mk("PKR", "PKR"), mk("USD", "$ USD")))));
    }
    const setMenu = (open) => { panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", () => setMenu(panel.hidden));
    document.addEventListener("click", (e) => { if (!panel.contains(e.target) && e.target !== toggle) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    panel.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

    function fillMenu() {
        const all = names();
        let groups = ((F.menu || {}).groups || []).map((g) => ({ title: g.title, list: g.categories.filter((c) => all.includes(c)) })).filter((g) => g.list.length);
        const used = groups.flatMap((g) => g.list), rest = all.filter((c) => !used.includes(c));
        if (rest.length) groups.push({ title: groups.length ? "More" : "Categories", list: rest });
        panel.replaceChildren(el("div", { class: "mcols" }, groups.map((g) => el("div", { class: "mcol" },
                el("div", { class: "mhead" }, el("strong", {}, g.title), el("small", {}, plural(g.list.reduce((n, c) => n + inCat(c).length, 0), "product", "products") + " · " + plural(g.list.length, "category", "categories"))),
                g.list.map((c) => el("a", { href: catUrl(c) }, el("span", {}, c), el("small", {}, String(inCat(c).length))))))),
            el("a", { class: "mall", href: catUrl("All") }, "View all products"));
    }

    // ----- footer -----
    const ICONS = {
        pin: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z",
        mail: "M2 5h20v14H2zm10 8L4 7v2l8 6 8-6V7z",
        phone: "M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z",
        facebook: "M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.500V8.800c0-.5.2-.8.5-.8z",
        instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17.500 5.500a1 1 0 1 1 0 2 1 1 0 0 1 0-2z",
        tiktok: "M14 2h3c.3 2.500 1.800 4 4 4.200v3c-1.500 0-2.800-.4-4-1.200V15a6.500 6.500 0 1 1-6.500-6.500h1v3.200a3.300 3.300 0 1 0 2.500 3.300z",
        youtube: "M22 8c-.2-1.500-1-2.300-2.500-2.500C17 5.200 12 5.200 12 5.200s-5 0-7.500.3C3 5.700 2.200 6.500 2 8c-.3 2.700-.3 5.300 0 8 .2 1.500 1 2.300 2.500 2.500 2.500.3 7.500.3 7.500.3s5 0 7.500-.3c1.500-.2 2.300-1 2.500-2.500.3-2.700.3-5.300 0-8zM10 15V9l5 3z",
        whatsapp: "M12 2a10 10 0 0 0-8.600 15L2 22l5.200-1.400A10 10 0 1 0 12 2zm4.800 13.800c-.2.6-1.200 1.200-1.700 1.200-1.500.2-3.500-.8-5-2.300S7.600 11.500 7.800 10c.1-.5.6-1.500 1.200-1.700h.9l1.200 2.700-.8 1.200c.8 1.600 1.900 2.700 3.500 3.500l1.200-.8 2 1z"
    };
    const icon = (n) => { const s = el("span", { class: "fi fi-" + n }); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + ICONS[n] + '"/></svg>'; return s; };
    K.icon = icon; // reused by js/collections.js (social slider)
    K.hasIcon = (n) => !!ICONS[n];
    const foot = $("footInfo"), ft = F.footer || {};
    const catCol = el("div", {}, el("h3", {}, "Product categories"), el("div", { class: "fcats" }));
    if (foot) {
        const row = (n, text, href) => el("p", {}, icon(n), href ? el("a", { href }, text) : el("span", {}, text));
        const social = Object.assign({}, ft.social, C.WHATSAPP ? { whatsapp: K.wa(K.hello) } : {});
        const links = [["Home", "index.html"], ["About us", "index.html#about"], ["Products", catUrl("All")], ["Privacy policy", "policies.html#privacy"], ["Returns and replacement", "policies.html#returns"], ["All policies", "policies.html"], ["Contact us", "contact.html"]];
        foot.className = "wrap fgrid";
        foot.replaceChildren(
            el("div", {}, pic(ft.logo, C.NAME, "flogo"), el("strong", { class: "fbrand" }, C.NAME), el("p", {}, ft.about)),
            el("div", {}, el("h3", {}, "Contact information"),
                C.ADDRESS ? row("pin", C.ADDRESS) : null,
                C.EMAIL ? row("mail", C.EMAIL, "mailto:" + C.EMAIL) : null,
                C.PHONE ? row("phone", C.PHONE, K.tel()) : null,
                el("div", { class: "social" }, Object.keys(social).filter((n) => social[n] && ICONS[n]).map((n) => el("a", { href: social[n], target: "_blank", rel: "noopener", "aria-label": n }, icon(n))))),
            el("nav", { "aria-label": "Quick links" }, el("h3", {}, "Quick links"), links.map((l) => el("a", { class: "flink", href: l[1] }, l[0]))),
            catCol,
            el("p", { class: "fcopy" }, "© " + new Date().getFullYear() + " " + C.NAME + ". All rights reserved."));
    }
    function fillCats() {
        catCol.lastChild.replaceChildren(...names().map((c) => el("details", {}, el("summary", {}, c),
            inCat(c).slice(0, 4).map((p) => el("a", { href: "product.html?id=" + encodeURIComponent(p.id) }, p.name)),
            el("a", { href: catUrl(c) }, "View all " + c))));
    }

    // ----- numbers strip -----
    const strip = $("homeTop") && F.strip && F.strip.show !== false ? el("div", { class: "strip" }) : null;
    if (strip) $("homeTop").append(strip);
    const fillStrip = () => { if (strip) strip.replaceChildren(...F.strip.items.concat(K.products.length ? [plural(K.products.length, "product", "products"), plural(names().length, "category", "categories")] : []).map((t) => el("span", {}, t))); };
    fillStrip();
    K.loadProducts().then(() => { fillMenu(); fillCats(); fillStrip(); }).catch(() => {
        panel.replaceChildren(el("a", { class: "mall", href: "shop.html" }, "View all products"));
    });

    // ----- policies page -----
    const pol = $("policyList");
    if (pol) {
        const list = window.POLICIES || [];
        $("policyNav").replaceChildren(...list.map((p) => el("a", { href: "#" + p.id }, p.title)));
        pol.replaceChildren(...list.map((p) => el("section", { class: "pcard", id: p.id }, el("h2", {}, p.title), p.text.map((t) => el("p", {}, t)))));
        const target = location.hash && $(location.hash.slice(1));
        if (target) target.scrollIntoView();
    }

    // ----- every page except the home page: "Why shop", "How ordering works" and FAQ above the footer -----
    // (the home page builds its own copy lower down; the texts come from js/feature.js)
    if (!$("homeBottom")) {
        let pb = $("prodBottom");
        if (!pb) { // pages without a ready slot: make one just above the footer
            pb = el("div", { id: "pageExtras" });
            const foot = document.querySelector("footer");
            if (foot) foot.before(pb);
        }
        if (on(F.why)) pb.append(sec("why", F.why.title, pic(F.why.image, F.why.title, "wide"), cards("div", F.why.items)));
        if (on(F.steps)) pb.append(sec("steps", F.steps.title, cards("ol", F.steps.items)));
        if (on(F.faq)) pb.append(sec("faq", F.faq.title, F.faq.items.map((i) => el("details", {}, el("summary", {}, i.q), el("p", {}, i.a)))));
    }

    // ----- home page -----
    const top = $("homeTop"), bottom = $("homeBottom");
    if (!top || !bottom) return;
    const s = F.saleBanner;
    if (on(s)) top.append(sec("sale", s.title, el("p", {}, s.text), el("a", { class: "btn solid", href: s.link }, s.button), pic(s.image, s.title)));

    const f = F.featured;
    if (on(f)) {
        const track = el("div", { class: "track" });
        const move = (d) => {
            const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
            const start = track.scrollLeft <= 5;
            if (d > 0 && end) track.scrollTo({ left: 0, behavior: "smooth" });
            else if (d < 0 && start) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
            else track.scrollBy({ left: d * track.clientWidth * 0.8, behavior: "smooth" });
        };
        const box = sec("featured", f.title, track, el("div", { class: "arrows" },
            el("button", { type: "button", "aria-label": "Previous products", onclick: () => move(-1) }, "‹"),
            el("button", { type: "button", "aria-label": "Next products", onclick: () => move(1) }, "›")));
        box.id = "featured";
        box.hidden = true;
        ($("homeFeatured") || top).append(box); // sits right under New arrivals on the home page
        const fill = () => {
            const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();
            // each entry in ids can be "P001", or { id: "P001", colour: "White" }, or ["P001", "White"]
            let list = (f.ids || []).map((x) => {
                const obj = x && typeof x === "object" && !Array.isArray(x);
                const id = Array.isArray(x) ? x[0] : obj ? x.id : x;
                const want = Array.isArray(x) ? x[1] : obj ? (x.colour || x.color) : "";
                const p = K.find(String(id == null ? "" : id).trim());
                if (!p) return null;
                const colour = want ? (p.colours || []).find((c) => norm(c) === norm(want)) : ""; // must be a colour this product really has
                return { p, colour: colour || "" };
            }).filter(Boolean);
            if (!list.length) {
                const newest = K.products.slice().reverse();
                list = newest.filter((p) => p.salePrice > 0).concat(newest.filter((p) => !(p.salePrice > 0))).filter((p) => p.stock > 0).map((p) => ({ p, colour: "" }));
            }
            track.replaceChildren(...list.slice(0, f.howMany || 8).map((x, i) => K.card(x.p, i, false, x.colour)));
            box.hidden = !list.length;
        };
        K.loadProducts().then(() => {
            fill();
            const before = K.onFresh;
            K.onFresh = () => { if (before) before(); fill(); };
        }).catch(() => {});
        let paused = false;
        ["pointerenter", "pointerdown", "focusin"].forEach((t) => box.addEventListener(t, () => { paused = true; }));
        ["pointerleave", "pointercancel", "focusout"].forEach((t) => box.addEventListener(t, () => { paused = false; }));
        box.addEventListener("touchend", () => setTimeout(() => { paused = false; }, 4000), { passive: true });
        if (f.autoSlideSeconds > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            {
            const phone = window.matchMedia("(max-width: 760px)"); // phones: no automatic sliding, visitors swipe or use the arrows
            setInterval(() => { if (!paused && !document.hidden && !phone.matches) move(1); }, f.autoSlideSeconds * 1000);
        }
    }

    const w = F.why, st = F.story, h = F.steps, l = F.lookbook, q = F.faq;
    if (on(w)) bottom.append(sec("why", w.title, pic(w.image, w.title, "wide"), cards("div", w.items)));
    if (on(st)) { const about = sec("story", st.title, el("p", {}, st.text), pic(st.image, st.title, "wide")); about.id = "about"; bottom.append(about); if (location.hash === "#about") about.scrollIntoView(); }
    if (on(h)) bottom.append(sec("steps", h.title, cards("ol", h.items)));
    if (on(l) && l.pictures.length) bottom.append(sec("look", l.title, el("div", { class: "lgrid" }, l.pictures.map((x, i) =>
        el("figure", {}, el("button", { type: "button", "aria-label": "Zoom photo", onclick: () => K.zoom(l.pictures.map((y) => y.image), i) }, pic(x.image, x.caption)), el("figcaption", {}, x.caption || ""))))));
    if (on(q)) bottom.append(sec("faq", q.title, q.items.map((i) => el("details", {}, el("summary", {}, i.q), el("p", {}, i.a)))));
})();
