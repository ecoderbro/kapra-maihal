// ===== Home page: sliding gallery in the red area (the product browser now lives in js/shop.js) =====
// old links like index.html?cat=Lawn#shop now open the shop page
if (new URLSearchParams(location.search).get("cat")) location.replace("shop.html" + location.search);
(function() {
    const K = window.KM,
        C = K.C,
        $ = K.$,
        el = K.el;

    // ----- hero slideshow -----
    // Desktop shows only gallery-N.jpg photos. Phones (window 760px wide or less) show only mobile-N.jpg photos.
    // FAST: the first photo shows as soon as it arrives; the other photos load one by one AFTER the page has finished loading.
    const box = $("heroSlides");
    const wide = C.GALLERY_IMAGES || [],
        tall = C.GALLERY_MOBILE_IMAGES || [];
    const full = (src) => "url('" + new URL(src, document.baseURI).href + "')"; // full address, so it works from the css folder too
    const mq = window.matchMedia("(max-width: 760px)"); // same width the CSS uses for phones
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probe = (src) => new Promise((done) => { // downloads one photo; the browser keeps it, so showing it afterwards is instant
        if (!src) return done(null);
        const im = new Image();
        im.onload = () => done(src);
        im.onerror = () => done(null);
        im.src = src;
    });
    const afterLoad = () => new Promise((go) => {
        const wait = () => setTimeout(go, 1200);
        if (document.readyState === "complete") wait();
        else window.addEventListener("load", wait, { once: true });
    });
    let token = 0,
        timer = null;

    async function startHero() {
        const my = ++token;
        clearInterval(timer);
        box.replaceChildren();
        const kind = mq.matches ? "m" : "d"; // d = laptop photo, m = phone photo (the CSS shows the right one)
        const slides = [];
        let at = 0;
        const add = (src) => {
            const div = document.createElement("div");
            div.className = kind;
            div.style.setProperty(kind === "m" ? "--m" : "--d", full(src));
            box.appendChild(div);
            slides.push(div);
            if (slides.length === 1) div.classList.add("on");
        };
        if (!still) timer = setInterval(() => {
            if (slides.length < 2) return;
            slides[at].classList.remove("on");
            at = (at + 1) % slides.length;
            slides[at].classList.add("on");
        }, (C.SLIDE_SECONDS || 4) * 1000);
        const run = async(list) => { // add every photo that exists, in order
            for (const src of list) {
                if (my !== token) return;
                const ok = await probe(src);
                if (my !== token) return;
                if (ok) {
                    const first = !slides.length;
                    add(ok);
                    if (first) await afterLoad(); // the rest wait until the page is ready
                }
            }
        };
        await run(mq.matches ? tall : wide);
        if (my === token && !slides.length) await run(mq.matches ? wide : tall); // none of this device's photos exist: use the other set
    }
    startHero();
    if (mq.addEventListener) mq.addEventListener("change", startHero);
})();
