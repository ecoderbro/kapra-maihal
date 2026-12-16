// ===== Product page: photo left, details right, same-category shawls below =====
(function() {
    const K = window.KM,
        C = K.C,
        $ = K.$,
        el = K.el,
        img = K.img,
        money = K.money,
        price = K.price;
    // short panels under the Add to cart button (edit the text here)
    const INFO = [
        { title: "Payment and delivery", text: ["Choose your payment method at checkout. For bank deposit, send us the payment screenshot on WhatsApp. Any delivery fee is shown in your cart."] },
        { title: "Replacement and refunds", text: ["A product that is not damaged can be replaced with a different one. Refunds are only for damaged items."] }
    ];
    const wanted = new URLSearchParams(location.search).get("id");
    const wantedColour = new URLSearchParams(location.search).get("colour"); // set when opened from a featured colour
    const phoneMq = window.matchMedia("(max-width: 760px)");
    let fitDesc = () => {}; // re-checks whether the description needs its Show more button
    let watcher = null; // shows the bottom "Add to cart" bar on phones once the main button scrolls out of view
    const BAG = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg></span>';

    // ===== product video: a YouTube link from the "Video" column, shown first =====
    // Only play/pause and sound on/off are offered. YouTube's own buttons are switched off, a clear layer sits on top so
    // nothing can be clicked inside YouTube's player, and the video is shown a little bigger than its frame
    // (VIDEO_ZOOM in config.js) so YouTube's title bar and logo fall outside the frame.
    const ytId = (v) => {
        v = String(v || "").trim();
        if (/^[\w-]{11}$/.test(v)) return v;
        const m = v.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/i);
        return m ? m[1] : "";
    };
    const ICO = {
        play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>',
        pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.6z"/></svg>',
        sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5v5h3.6L13 19V5L7.6 9.5H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.2 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6.2a8.2 8.2 0 0 1 0 11.6"/></svg>',
        mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5v5h3.6L13 19V5L7.6 9.5H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="m16.5 9.5 5 5m0-5-5 5"/></svg>'
    };
    let ytApi = null; // YouTube's player code is downloaded once, the first time a video is needed
    function loadYT() {
        if (ytApi) return ytApi;
        ytApi = new Promise((ok, no) => {
            if (window.YT && window.YT.Player) return ok(window.YT);
            const prev = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => { if (prev) prev();
                ok(window.YT); };
            const sc = document.createElement("script");
            sc.src = "https://www.youtube.com/iframe_api";
            sc.async = true;
            sc.onerror = () => no(new Error("YouTube could not load"));
            document.head.appendChild(sc);
            setTimeout(() => no(new Error("YouTube took too long")), 15000);
        });
        ytApi.catch(() => { ytApi = null; });
        return ytApi;
    }
    let curVideo = null; // the video of the product on screen (removed when the page redraws)

    function mkVideo(id, onFail) {
        const zoom = Number(C.VIDEO_ZOOM) > 1 ? Number(C.VIDEO_ZOOM) : 1.3;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // those visitors press play themselves
        const holder = el("div", { class: "vframe" }); // YouTube swaps this for its player
        const wrap = el("div", { class: "vwrap" }, holder);
        wrap.style.setProperty("--vz", String(zoom));
        const shield = el("div", { class: "vshield" });
        const big = el("button", { type: "button", class: "vbig", "aria-label": "Play video", hidden: "hidden" });
        const bPlay = el("button", { type: "button", class: "vbtn" });
        const bMute = el("button", { type: "button", class: "vbtn" });
        const box = el("div", { class: "vbox" }, wrap, shield, big, el("div", { class: "vctl" }, bPlay, bMute));
        box.style.backgroundImage = "url('https://i.ytimg.com/vi/" + id + "/hqdefault.jpg')"; // shows while the player loads
        box.addEventListener("keydown", (e) => e.stopPropagation()); // so Enter/Space on these buttons is not taken by the photo zoom
        big.innerHTML = ICO.play;
        let player = null, ready = false, playing = false, muted = true, userPaused = calm, active = true, inView = true, tabOn = !document.hidden, dead = false;

        const paint = () => {
            bPlay.innerHTML = playing ? ICO.pause : ICO.play;
            bPlay.setAttribute("aria-label", playing ? "Pause video" : "Play video");
            bMute.innerHTML = muted ? ICO.mute : ICO.sound;
            bMute.setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
            big.hidden = playing || !ready;
        };
        paint();
        // plays only while it is the photo on screen, in view, in the open tab, and the visitor has not paused it
        const sync = () => {
            if (!ready || dead) return;
            const want = active && inView && tabOn && !userPaused;
            try {
                if (want && !playing) player.playVideo();
                else if (!want && playing) player.pauseVideo();
            } catch (e) {}
        };
        const toggle = () => {
            if (!ready || dead) return;
            try {
                if (playing) { userPaused = true;
                    player.pauseVideo(); } else { userPaused = false;
                    player.playVideo(); }
            } catch (e) {}
        };
        bPlay.addEventListener("click", toggle);
        big.addEventListener("click", toggle);
        shield.addEventListener("click", toggle);
        bMute.addEventListener("click", () => {
            if (!ready || dead) return;
            try { if (muted) { player.unMute();
                    player.setVolume(100); } else player.mute();
                muted = !muted; } catch (e) {}
            paint();
        });

        function onReady() {
            ready = true;
            try { player.mute(); } catch (e) {}
            try { const f = player.getIframe();
                f.setAttribute("tabindex", "-1");
                f.setAttribute("title", "Product video"); } catch (e) {}
            paint();
            sync();
        }

        function onState(e) {
            const st = e.data; // 1 playing, 2 paused, 3 buffering, 0 ended
            if (st === 0) { try { player.playVideo(); } catch (x) {} return; } // loop
            playing = st === 1 || st === 3;
            if (st === 1) box.classList.add("live"); // the video fades in once it really plays
            paint();
        }
        const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => { inView = en[0].isIntersecting;
            sync(); }, { threshold: 0.2 }) : null;
        if (io) io.observe(box);
        const vis = () => { tabOn = !document.hidden;
            sync(); };
        document.addEventListener("visibilitychange", vis);

        const api = {
            id,
            box,
            enter() { active = true;
                sync(); },
            leave() { active = false;
                sync(); },
            destroy() {
                dead = true;
                document.removeEventListener("visibilitychange", vis);
                if (io) io.disconnect();
                try { if (player && player.destroy) player.destroy(); } catch (e) {}
            }
        };

        function fail() { // private video, embedding switched off, or YouTube blocked: the shop carries on with photos only
            if (dead) return;
            api.destroy();
            if (onFail) onFail();
        }
        loadYT().then((YT) => {
            if (dead) return;
            const vars = { autoplay: userPaused ? 0 : 1, mute: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, rel: 0, playsinline: 1, loop: 1, playlist: id, cc_load_policy: 0 };
            if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
            player = new YT.Player(holder, { host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%", playerVars: vars, events: { onReady, onStateChange: onState, onError: fail } });
        }).catch(fail);
        return api;
    }

    function removeBar() {
        document.querySelectorAll(".sticky").forEach((n) => n.remove());
        document.body.classList.remove("has-sticky", "sticky-on");
        if (watcher) { watcher.disconnect();
            watcher = null; }
    }

    // tells Google what this product is
    function seo(p) {
        const site = "https://www.atzareen.store", url = site + "/product.html?id=" + encodeURIComponent(p.id);
        const text = (p.description || p.name + " from " + C.NAME + ".").slice(0, 160);
        const tag = (sel, make) => document.head.querySelector(sel) || document.head.appendChild(make());
        tag('meta[name="description"]', () => el("meta", { name: "description" })).setAttribute("content", text);
        tag('link[rel="canonical"]', () => el("link", { rel: "canonical" })).setAttribute("href", url);
        tag('#ld', () => el("script", { id: "ld", type: "application/ld+json" })).textContent = JSON.stringify({
            "@context": "https://schema.org", "@type": "Product", name: p.name, description: text,
            image: (p.images || []).map((i) => new URL(i, site + "/").href),
            offers: { "@type": "Offer", url, priceCurrency: C.CURRENCY, price: price(p), availability: "https://schema.org/" + (p.stock > 0 ? "InStock" : "OutOfStock") }
        });
    }

    function render(p) {
        removeBar();
        if (curVideo) { curVideo.destroy();
            curVideo = null; }
        document.title = p.name + " — " + C.NAME;
        seo(p);
        const sel = { size: p.sizes.length === 1 ? p.sizes[0] : "", colour: (wantedColour && p.colours.find((c) => c.trim().toLowerCase() === wantedColour.trim().toLowerCase())) || p.colours[0] || "", qty: 1 }; // the colour from the link, else the first colour, is already chosen

        // left: the video (when the product has one) first, then the big photo (tap to zoom) + thumbnails (they change when a colour is picked)
        let photos = [],
            cur = 0, // slot on screen: 0 is the video when there is one, then the photos
            hasVid = false,
            vid = null;
        const off = () => (hasVid ? 1 : 0);
        const total = () => photos.length + off();
        const onVideo = () => hasVid && cur === 0;
        const zoomNow = () => { if (!onVideo()) K.zoom(photos, cur - off(), (j) => pick(j + off())); };
        const imgBox = el("div", { class: "pimg" });
        const main = el("div", {
            class: "main",
            role: "button",
            tabindex: "0",
            "aria-label": "Zoom photo",
            onclick: zoomNow,
            onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault();
                    zoomNow(); } }
        }, imgBox);
        const thumbs = el("div", { class: "thumbs" });

        const step = (d) => { if (total() > 1) pick((cur + d + total()) % total()); };
        const arrows = [-1, 1].map((d) => el("button", { type: "button", class: "garrow " + (d < 0 ? "l" : "r"), "aria-label": d < 0 ? "Previous photo" : "Next photo", onclick: () => step(d) }, d < 0 ? "‹" : "›"));
        const stage = el("div", { class: "stage" }, main, arrows);
        let x0 = null;
        main.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
        main.addEventListener("touchend", (e) => {
            const dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 50) { e.preventDefault(); step(dx < 0 ? 1 : -1); }
        });
        main.addEventListener("pointermove", (e) => {
            const r = main.getBoundingClientRect();
            main.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
            main.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
        });

        function pick(i) {
            cur = i;
            const v = onVideo();
            main.classList.toggle("is-video", v);
            main.setAttribute("role", v ? "group" : "button");
            main.setAttribute("aria-label", v ? "Product video" : "Zoom photo");
            if (hasVid) { // the video stays on the page (so it does not reload); it just plays or pauses
                vid.box.hidden = !v;
                if (v) vid.enter(); else vid.leave();
            }
            imgBox.hidden = v;
            if (!v) imgBox.replaceChildren(img(photos[i - off()], p.name, true));
            thumbs.querySelectorAll("button").forEach((b, n) => b.classList.toggle("on", n === i));
        }

        // toPhoto: true after a colour is picked, so the visitor sees that colour's photo instead of the video
        function setPhotos(list, toPhoto) {
            photos = list;
            const items = list.map((src, n) =>
                el("button", { type: "button", "aria-label": "Photo " + (n + 1), onclick: () => pick(n + off()) }, img(src, "", false, true)));
            if (hasVid) {
                const mark = el("span", { class: "vplayic" });
                mark.innerHTML = ICO.play;
                items.unshift(el("button", { type: "button", class: "vth", "aria-label": "Product video", onclick: () => pick(0) },
                    img("https://i.ytimg.com/vi/" + vid.id + "/hqdefault.jpg", "", false), mark));
            }
            thumbs.replaceChildren(...(items.length > 1 ? items : []));
            pick(hasVid && toPhoto && list.length ? 1 : 0);
        }
        const showArrows = () => arrows.forEach((b) => { b.hidden = total() < 2; });

        const vId = ytId(p.video);
        if (vId) {
            vid = mkVideo(vId, () => { // the video could not be played: drop it and show the photos
                if (!hasVid) return;
                hasVid = false;
                const gone = vid;
                vid = null;
                curVideo = null;
                gone.box.remove();
                main.classList.remove("is-video");
                setPhotos(photos);
                showArrows();
            });
            hasVid = true;
            curVideo = vid;
            main.prepend(vid.box);
        }
        setPhotos(K.photosFor(p, sel.colour)); // video first; a product without a video starts on its photos as before
        showArrows();

        // right: options
        function group(label, values, key, extra) {
            if (!values.length) return null;
            const err = el("span", { class: "err" });
            const row = el("div", { class: "opts" }, values.map((v) =>
                el("button", {
                    type: "button",
                    class: "opt" + (sel[key] === v ? " on" : ""),
                    onclick: (ev) => {
                        sel[key] = v;
                        if (key === "colour") { setPhotos(K.photosFor(p, v), true); showArrows(); } // show this colour's photos
                        err.textContent = "";
                        row.querySelectorAll(".opt").forEach((b) => b.classList.remove("on"));
                        ev.currentTarget.classList.add("on");
                    }
                }, v)));
            return el("div", { class: "grp" }, el("div", { class: "ghead" }, el("h4", {}, label), extra || null), row, err);
        }
        const guideLink = p.sizes.length && C.SIZE_GUIDE ? el("button", { type: "button", class: "linkbtn", onclick: () => K.sizeGuide() }, "Size guide") : null;
        const gSize = group("Size", p.sizes, "size", guideLink),
            gColour = group("Colour", p.colours, "colour");
        const qtyNum = el("strong", {}, "1");
        const maxQ = Math.min(C.MAX_QTY, Math.max(p.stock, 1));
        const setQty = (d) => {
            sel.qty = Math.min(maxQ, Math.max(1, sel.qty + d));
            qtyNum.textContent = sel.qty;
        };
        const soldOut = p.stock <= 0;

        // Add to cart button (one in the page, one in the phone bottom bar)
        const adds = [];
        let timer = null;
        const label = (b, text) => { b.innerHTML = BAG + "<span>" + text + "</span>"; };
        const mkAdd = () => {
            const b = el("button", { type: "button", class: "btn solid add", disabled: soldOut ? "disabled" : null, onclick: doAdd });
            label(b, soldOut ? "Sold out" : "Add to cart");
            adds.push(b);
            return b;
        };

        function flash() {
            adds.forEach((b) => { b.classList.add("done");
                label(b, "Added ✓"); });
            clearTimeout(timer);
            timer = setTimeout(() => adds.forEach((b) => { b.classList.remove("done");
                label(b, "Add to cart"); }), 1800);
        }

        function doAdd(ev, buy) {
            let bad = null;
            [
                [gSize, "size", "Please choose a size."],
                [gColour, "colour", "Please choose a colour."]
            ].forEach(([g, k, m]) => {
                if (g && !sel[k]) {
                    g.querySelector(".err").textContent = m;
                    bad = bad || g;
                }
            });
            if (bad) { bad.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
            if (buy) { // add it (without doubling what is already there) and open checkout
                const had = K.cart.find((l) => l.id === p.id && l.size === sel.size && l.colour === sel.colour);
                if (had) { had.qty = Math.max(had.qty, sel.qty); K.saveCart(); }
                else K.addToCart(p, sel, maxQ);
                location.href = "checkout.html";
                return;
            }
            K.addToCart(p, sel, maxQ);
            flash();
        }
        const mkBuy = () => soldOut ? null : el("button", { type: "button", class: "btn solid buy", onclick: (ev) => doAdd(ev, true) }, "Buy now");
        const addMain = mkAdd();
        async function share() {
            try {
                if (navigator.share) await navigator.share({ title: p.name, url: location.href });
                else { await navigator.clipboard.writeText(location.href); K.toast("Link copied"); }
            } catch (e) {}
        }

        // description: sits under the photo; a long one is shrunk to 4 lines with a Show more / Show less button
        const descText = (p.description || "").trim();
        let gdesc = null;
        fitDesc = () => {};
        if (descText) {
            const descEl = el("p", { class: "clamp" }, descText);
            const descMore = el("button", {
                type: "button",
                class: "more",
                hidden: "hidden",
                "aria-expanded": "false",
                onclick: (ev) => {
                    const open = !descEl.classList.toggle("clamp"); // clamp removed = fully open
                    ev.currentTarget.textContent = open ? "Show less" : "Show more";
                    ev.currentTarget.setAttribute("aria-expanded", String(open));
                }
            }, "Show more");
            gdesc = el("div", { class: "gdesc" }, el("h4", {}, "Description"), descEl, descMore);
            // show the button only when the text really is longer than 4 lines on this screen
            fitDesc = () => { if (descEl.classList.contains("clamp")) descMore.hidden = descEl.scrollHeight <= descEl.clientHeight + 1; };
        }

        // description: under the photo on laptops, under the colour options on phones
        const galEl = el("div", { class: "gal" }, stage, thumbs);
        const qtyHead = el("h4", {}, "Quantity");
        $("product").replaceChildren(
            galEl,
            el("div", { class: "det" },
                p.category ? el("span", { class: "cat" }, p.category) : null,
                el("h1", {}, p.name),
                el("div", { class: "price big" }, K.m(price(p)), p.salePrice > 0 ? K.m(p.price, "s") : null, K.off(p) ? el("span", { class: "offtag" }, "-" + K.off(p) + "% OFF") : null),
                gSize, gColour,
                qtyHead,
                el("div", { class: "qty" }, el("button", { type: "button", onclick: () => setQty(-1) }, "−"), qtyNum, el("button", { type: "button", onclick: () => setQty(1) }, "+")),
                el("div", { class: "addrow" }, addMain, mkBuy()),
                p.stock > 0 && p.stock <= 3 ? el("p", { class: "low" }, "Only " + p.stock + " left in stock") : null,
                el("div", { class: "actions" },
                    C.WHATSAPP ? el("a", { class: "chip", target: "_blank", rel: "noopener", href: K.wa("Hello " + C.NAME + ", I have a question about " + p.name + ": " + location.href) }, "Ask on WhatsApp") : null,
                    el("button", { type: "button", class: "chip", onclick: share }, "Share")),
                INFO.map((x) => el("details", {}, el("summary", {}, x.title), x.text.map((t) => el("p", {}, t)))),
                el("p", { class: "polnote" }, "Replacement available; refund only if the product arrives damaged. ", el("a", { href: "policies.html#returns" }, "Read our policies"))));
        $("pStatus").textContent = "";
        const place = () => {
            if (!gdesc) return;
            if (phoneMq.matches) qtyHead.before(gdesc); else galEl.append(gdesc);
            fitDesc();
        };
        place();
        phoneMq.onchange = place; // phone turned sideways / window resized: move it to the right place
        fitDesc();
        requestAnimationFrame(fitDesc);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitDesc());

        // phone-only bar at the bottom: price + Add to cart, shown once the main button is out of view
        const bar = el("div", { class: "sticky" },
            el("div", { class: "sp" }, el("div", { class: "price" }, K.m(price(p)), p.salePrice > 0 ? K.m(p.price, "s") : null)),
            mkAdd(), mkBuy());
        document.body.appendChild(bar);
        document.body.classList.add("has-sticky");
        if ("IntersectionObserver" in window) {
            watcher = new IntersectionObserver((en) => {
                const show = !en[0].isIntersecting;
                bar.classList.toggle("show", show);
                document.body.classList.toggle("sticky-on", show);
            });
            watcher.observe(addMain);
        } else {
            bar.classList.add("show");
            document.body.classList.add("sticky-on");
        }
    }

    function show(list) {
        const p = list.find((x) => x.id === wanted);
        if (!p) {
            removeBar();
            $("product").replaceChildren();
            $("pStatus").textContent = "Sorry, we could not find this product.";
            return;
        }
        render(p);
        recent(p, list);
        // more shawls from the SAME category
        const rel = p.category ? list.filter((x) => x.id !== p.id && x.category === p.category) : [];
        if (rel.length) {
            $("relTitle").textContent = "More in " + p.category;
            $("relGrid").replaceChildren(...rel.slice(0, 12).map((x, i) => K.card(x, i)));
            $("related").hidden = false;
        } else { $("related").hidden = true; }
    }
    function recent(p, list) {
        let ids = [];
        try { ids = JSON.parse(localStorage.getItem("km_recent") || "[]"); } catch (e) {}
        const seen = ids.filter((id) => id !== p.id).map((id) => list.find((x) => x.id === id)).filter(Boolean).slice(0, 4);
        try { localStorage.setItem("km_recent", JSON.stringify([p.id, ...ids.filter((id) => id !== p.id)].slice(0, 8))); } catch (e) {}
        $("recent").hidden = !seen.length;
        $("recGrid").replaceChildren(...seen.map((x, i) => K.card(x, i)));
    }
    window.addEventListener("resize", () => fitDesc()); // phone turned sideways, window resized
    K.onFresh = () => show(K.products); // newer data arrived: redraw
    K.loadProducts().then(show).catch((err) => { $("pStatus").textContent = err.message; });
})();
