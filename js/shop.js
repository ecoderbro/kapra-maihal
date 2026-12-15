// ===== Shop page: category boxes, then products, with sort + filters (moved here from the home page) =====
(function() {
    const K = window.KM,
        C = K.C,
        $ = K.$,
        el = K.el;

    // ----- product grid: categories first, then products, with sort + filters -----
    let cat = null; // null = showing the category boxes
    const f = { sort: "featured", min: null, max: null, sale: false, stock: false };
    const price = K.price;
    const disp = (p) => (K.cur() === "USD" ? price(p) / K.rate() : price(p)); // price in the currency the visitor is viewing
    const shop = $("shop");

    // category boxes + "back" button (created here, so index.html is not changed)
    const catGrid = el("div", { class: "catgrid", id: "catGrid" });
    const back = el("button", {
        type: "button",
        class: "linkbtn catback",
        hidden: "hidden",
        onclick: () => {
            if (history.state && history.state.km) history.back();
            else showCats();
        }
    }, "← All categories");
    $("status").before(back, catGrid);

    function showCats() {
        cat = null;
        renderGrid();
    }

    function openCat(c) {
        cat = c;
        history.pushState({ km: 1, cat: c }, "");
        renderChips();
        renderGrid();
        shop.scrollIntoView({ behavior: "smooth" });
    }
    window.addEventListener("popstate", (e) => {
        if (e.state && e.state.km && e.state.cat) {
            cat = e.state.cat;
            renderChips();
            renderGrid();
        } else showCats();
    });

    function renderCats() {
        const names = [...new Set(K.products.map((p) => p.category).filter(Boolean))];
        catGrid.replaceChildren(...names.map((c, i) => {
            const list = K.products.filter((p) => p.category === c);
            return el("button", { type: "button", class: "catbox", style: "--i:" + i, onclick: () => openCat(c) },
                K.img(list[0].images[0], c, i < 4, true),
                el("span", { class: "catname" }, el("strong", {}, c), el("small", {}, list.length + (list.length === 1 ? " item" : " items"))));
        }));
    }

    function renderChips(centerActive) {
        const box = $("chips");
        const kept = box.scrollLeft; // redrawing the buttons must not throw the strip back to the start
        const cats = ["All"].concat([...new Set(K.products.map((p) => p.category).filter(Boolean))]);
        box.replaceChildren(...cats.map((c) =>
            el("button", {
                class: "chip" + (c === cat ? " on" : ""),
                onclick: () => {
                    cat = c;
                    renderChips(true);
                    renderGrid();
                }
            }, c)));
        box.scrollLeft = kept;
        if (centerActive) { // after a tap, glide the chosen category to the middle of the strip (sideways only, the page never jumps)
            const on = box.querySelector(".chip.on");
            if (on) box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
        }
    }

    const num = (v) => { v = String(v).trim(); if (v === "") return null; const n = Number(v); return isFinite(n) && n >= 0 ? n : null; };
    const filterCount = () => (f.min != null || f.max != null ? 1 : 0) + (f.sale ? 1 : 0) + (f.stock ? 1 : 0);

    function visible() {
        let lo = f.min,
            hi = f.max;
        if (lo != null && hi != null && lo > hi) { const t = lo;
            lo = hi;
            hi = t; } // typed the wrong way round: still works
        let list = K.products.filter((p) =>
            (cat === "All" || p.category === cat) &&
            (lo == null || disp(p) >= lo) && (hi == null || disp(p) <= hi) &&
            (!f.sale || p.salePrice > 0) && (!f.stock || p.stock > 0));
        if (f.sort === "low") list = list.slice().sort((a, b) => price(a) - price(b));
        else if (f.sort === "high") list = list.slice().sort((a, b) => price(b) - price(a));
        else if (f.sort === "az") list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
        else if (f.sort === "new") list = list.slice().reverse(); // newest = the last rows in your Products sheet
        return list;
    }

    function renderGrid() {
        const inCats = cat === null;
        const head = $("shopTitle");
        if (head) { // the big title follows what is on screen
            head.textContent = inCats ? "Shop by category" : cat === "All" ? "All shawls" : cat;
            document.title = head.textContent + " \u2014 " + C.NAME;
        }
        shop.classList.toggle("cats-mode", inCats);
        back.hidden = inCats;
        catGrid.hidden = !inCats;
        if (inCats) { // category boxes
            renderCats();
            $("grid").replaceChildren();
            $("status").textContent = K.products.length ? "" : "No products yet. Please check back soon.";
            return;
        }
        const list = visible();
        $("grid").replaceChildren(...list.map((p, i) => K.card(p, i, i < 4)));
        const n = filterCount();
        $("filterBtn").textContent = n ? "Filters (" + n + ")" : "Filters";
        $("filterBtn").classList.toggle("on", n > 0);
        $("count").textContent = K.products.length ? list.length + (list.length === 1 ? " item" : " items") : "";
        $("status").textContent = !K.products.length ? "No products yet. Please check back soon." :
            (!list.length ? (n ? "Nothing matches your filters." : "Nothing here yet.") : "");
    }

    function priceHints() { // show the lowest and highest price in the empty boxes
        const prices = K.products.map(disp).filter((x) => x > 0);
        if (!prices.length) return;
        $("pMin").placeholder = String(Math.floor(Math.min(...prices)));
        $("pMax").placeholder = String(Math.ceil(Math.max(...prices)));
    }

    $("sort").addEventListener("change", (e) => { f.sort = e.target.value;
        renderGrid(); });
    $("filterBtn").addEventListener("click", () => {
        const box = $("filters");
        box.hidden = !box.hidden;
        $("filterBtn").setAttribute("aria-expanded", String(!box.hidden));
    });
    $("pMin").addEventListener("input", (e) => { f.min = num(e.target.value);
        renderGrid(); });
    $("pMax").addEventListener("input", (e) => { f.max = num(e.target.value);
        renderGrid(); });
    $("fSale").addEventListener("change", (e) => { f.sale = e.target.checked;
        renderGrid(); });
    $("fStock").addEventListener("change", (e) => { f.stock = e.target.checked;
        renderGrid(); });
    $("fClear").addEventListener("click", () => {
        f.min = f.max = null;
        f.sale = f.stock = false;
        $("pMin").value = "";
        $("pMax").value = "";
        $("fSale").checked = false;
        $("fStock").checked = false;
        renderGrid();
    });

    K.onCurrency = () => { // typed price limits belong to the old currency: clear them
        const had = f.min != null || f.max != null;
        f.min = f.max = null;
        $("pMin").value = "";
        $("pMax").value = "";
        priceHints();
        if (had) renderGrid();
    };

    // grey placeholder cards while the first load is in progress
    $("grid").replaceChildren(...[0, 1, 2, 3].map(() => el("div", { class: "skel" })));
    K.onFresh = () => {
        renderChips();
        priceHints();
        renderGrid();
    }; // newer data arrived: redraw
    K.loadProducts().then(() => {
            const want = new URLSearchParams(location.search).get("cat"); // opened from the header or footer
            if (want && (want === "All" || K.products.some((p) => p.category === want))) {
                cat = want;
            }
            renderChips();
            priceHints();
            renderGrid();
        })
        .catch((err) => {
            $("grid").replaceChildren();
            $("status").textContent = err.message;
        });
})();
