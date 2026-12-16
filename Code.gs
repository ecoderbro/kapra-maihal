/**
 * ZARÉEN — shop backend (Google Apps Script)
 * Put this script in your ORDERS spreadsheet (Extensions > Apps Script).
 * It reads products from the PRODUCTS spreadsheet and writes orders to the ORDERS spreadsheet.
 * The website can read ACTIVE products and add new orders. It can never read orders.
 *
 * Colour photos: each product can have up to 4 photos per colour, kept in a "ColourImages"
 * tab inside the PRODUCTS spreadsheet (run setupColourImages once to create it).
 * Video: the Products tab has a "Video" column (just before Image 1). Paste a YouTube link there; the shop plays it first on the product page.
 * Payment: the Payment column shows "Bank Deposit" or "Cash on Delivery".
 */
const PRODUCTS_FILE_ID = "18otj7ay0A7oD9j__WW0RquxH3Tj-8Ypt5k4_L_JsmXc";  // REPLACE with the ID of your NEW Products sheet
const PRODUCTS_TAB = "Products";
const COLOUR_TAB = "ColourImages";
const ORDERS_TAB = "Orders";
const TIMEZONE = "Asia/Karachi";
const DELIVERY_FEE = 300;          // flat delivery fee added to every order. 0 = no fee shown.
const MAX_QTY = 10;              // keep equal to MAX_QTY in js/config.js
const MAX_COLOUR_PHOTOS = 4;     // most photos shown for one colour
const OWNER_EMAIL = "atzareen@gmail.com";          // optional: email to notify about each new order
const STATUSES = ["New Order", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled", "Returned"];
const P_HEADERS = ["ID", "Name", "Category", "Price", "Sale Price", "Sizes", "Colours", "Stock",
  "Video", "Image 1", "Image 2", "Image 3", "Description", "Active"];
const C_HEADERS = ["Product ID", "Colour", "Image 1", "Image 2", "Image 3", "Image 4"];
const O_HEADERS = ["Order ID", "Date", "Customer Name", "Phone", "Email", "City", "Address",
  "Items", "Subtotal", "Delivery", "Total", "Payment", "Note", "Status"];

// Run ONCE: prepares the Products file (headers + Yes/No dropdown).
function setupProducts() {
  const ss = SpreadsheetApp.openById(PRODUCTS_FILE_ID);
  const sh = ss.getSheetByName(PRODUCTS_TAB) || ss.insertSheet(PRODUCTS_TAB);
  sh.getRange(1, 1, 1, P_HEADERS.length).setValues([P_HEADERS])
    .setFontWeight("bold").setBackground("#7a1f2b").setFontColor("#ffffff");
  sh.setFrozenRows(1);
  const yn = SpreadsheetApp.newDataValidation().requireValueInList(["Yes", "No"], true).build();
  sh.getRange(2, P_HEADERS.indexOf("Active") + 1, sh.getMaxRows() - 1, 1).setDataValidation(yn);
  sh.setColumnWidths(1, P_HEADERS.length, 130);
}

// Run ONCE: prepares the Orders file (headers, filter, Status dropdown).
function setupOrders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(ORDERS_TAB) || ss.insertSheet(ORDERS_TAB);
  sh.getRange(1, 1, 1, O_HEADERS.length).setValues([O_HEADERS])
    .setFontWeight("bold").setBackground("#000000").setFontColor("#ffffff");
  sh.setFrozenRows(1);
  if (!sh.getFilter()) sh.getRange(1, 1, sh.getMaxRows(), O_HEADERS.length).createFilter();
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sh.getRange(2, 14, sh.getMaxRows() - 1, 1).setDataValidation(rule);
  sh.setColumnWidths(1, O_HEADERS.length, 140);
  sh.setColumnWidth(8, 320);
}

// Run ONCE: creates the ColourImages tab inside the PRODUCTS file (headings, formatting, hints).
// Safe to run again: if the tab already exists it changes nothing.
function setupColourImages() {
  const ss = SpreadsheetApp.openById(PRODUCTS_FILE_ID);
  if (ss.getSheetByName(COLOUR_TAB)) {
    Logger.log("The ColourImages tab already exists in the Products file. Nothing was changed.");
    return;
  }
  const sh = ss.insertSheet(COLOUR_TAB);
  sh.getRange(1, 1, 1, C_HEADERS.length).setValues([C_HEADERS])
    .setFontWeight("bold").setBackground("#7a1f2b").setFontColor("#ffffff");
  sh.setFrozenRows(1);
  sh.getRange("A:B").setNumberFormat("@");            // plain text so IDs are never changed
  sh.setColumnWidth(1, 110);
  sh.setColumnWidth(2, 120);
  sh.setColumnWidths(3, 4, 300);
  sh.getRange("A1").setNote("Same ID as in the ID column of your Products tab (e.g. KM001).");
  sh.getRange("B1").setNote("A colour this product has, e.g. Red. Capital letters do not matter.");
  sh.getRange("C1").setNote("One row per colour. Fill only the photos you have (maximum 4). Leave the rest empty.");
  Logger.log("ColourImages tab created in the Products file.");
}

// Reads the ColourImages tab into { productId: { colour: [photo, photo, ...] } }
function readColourImages(ss) {
  const sh = (ss || SpreadsheetApp.openById(PRODUCTS_FILE_ID)).getSheetByName(COLOUR_TAB);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const id = String(rows[i][0] || "").trim();
    const colour = String(rows[i][1] || "").trim();
    if (!id || !colour) continue;
    const photos = rows[i].slice(2, 2 + MAX_COLOUR_PHOTOS)
      .map(function (x) { return String(x || "").trim(); })
      .filter(Boolean);
    if (!photos.length) continue;
    if (!out[id]) out[id] = {};
    // same colour in two rows (or spelled with different capitals) = ONE colour: combine, keep the first 4
    const key = Object.keys(out[id]).filter(function (k) { return k.toLowerCase() === colour.toLowerCase(); })[0] || colour;
    out[id][key] = (out[id][key] || []).concat(photos).slice(0, MAX_COLOUR_PHOTOS);
  }
  return out;
}

// Turns any YouTube link (watch?v=, youtu.be/, shorts/, embed/, live/) or a bare video id into the 11-character video id.
// Anything that is not a YouTube link gives "" (so a typo in the sheet can never break the shop).
function ytId(v) {
  const s = String(v || "").trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/i);
  return m ? m[1] : "";
}

// Reads the Products tab into a list of objects (columns found by header name)
function readProducts(ss) {
  const sh = (ss || SpreadsheetApp.openById(PRODUCTS_FILE_ID)).getSheetByName(PRODUCTS_TAB);
  if (!sh || sh.getLastRow() < 2) return { sh: sh, list: [] };
  const vals = sh.getDataRange().getValues();
  const col = {};
  vals[0].forEach(function (h, i) { col[String(h).trim()] = i; });
  const split = function (s) { return String(s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); };
  const list = [];
  for (let r = 1; r < vals.length; r++) {
    const v = vals[r];
    const id = String(v[col["ID"]] || "").trim();
    if (!id || String(v[col["Active"]]).trim().toLowerCase() !== "yes") continue;
    list.push({
      row: r + 1, stockCol: col["Stock"] + 1,
      id: id, name: String(v[col["Name"]] || "").trim(), category: String(v[col["Category"]] || "").trim(),
      price: Number(v[col["Price"]]) || 0, salePrice: Number(v[col["Sale Price"]]) || 0,
      sizes: split(v[col["Sizes"]]), colours: split(v[col["Colours"]]),
      stock: Math.max(0, Math.floor(Number(v[col["Stock"]]) || 0)),
      video: ytId(v[col["Video"]]),
      images: [v[col["Image 1"]], v[col["Image 2"]], v[col["Image 3"]]].map(function (x) { return String(x || "").trim(); }).filter(Boolean),
      description: String(v[col["Description"]] || "").trim()
    });
  }
  return { sh: sh, list: list };
}

// ===== SPEED: the product list is kept ready in memory, so visitors never wait for the spreadsheet =====
const CACHE_KEY = "products_v4";   // v4: product list now includes the Video column
const CACHE_SECONDS = 600;           // kept for 10 minutes; the 5-minute timer below refreshes it before it runs out
const CHUNK = 30000;                 // Google allows ~100 KB per cache entry, so a long list is stored in pieces

function cachePut(text) {
  const parts = Math.ceil(text.length / CHUNK);
  const obj = {};
  for (let i = 0; i < parts; i++) obj[CACHE_KEY + "_" + i] = text.slice(i * CHUNK, (i + 1) * CHUNK);
  obj[CACHE_KEY + "_n"] = String(parts);
  CacheService.getScriptCache().putAll(obj, CACHE_SECONDS);
}

function cacheGet() {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(CACHE_KEY + "_n"));
  if (!n) return null;
  const keys = [];
  for (let i = 0; i < n; i++) keys.push(CACHE_KEY + "_" + i);
  const got = cache.getAll(keys);
  let out = "";
  for (let i = 0; i < n; i++) {
    if (got[keys[i]] == null) return null;
    out += got[keys[i]];
  }
  return out;
}

function cacheClear() {
  CacheService.getScriptCache().remove(CACHE_KEY + "_n");
}

// Builds the text the website downloads (products + colour photos). Opens the Products file only ONCE.
function buildProductsText() {
  const ss = SpreadsheetApp.openById(PRODUCTS_FILE_ID);
  let colourMap = {};
  try { colourMap = readColourImages(ss); } catch (x) { colourMap = {}; }   // a problem here must never stop the shop loading
  const products = readProducts(ss).list.filter(function (p) { return p.price > 0 && p.name; })
    .map(function (p) {
      delete p.row; delete p.stockCol;
      p.colourImages = colourMap[p.id] || {};
      return p;
    });
  return JSON.stringify({ ok: true, products: products, settings: { deliveryFee: DELIVERY_FEE } });
}

// Runs by the timer (every 5 minutes): keeps the script awake and the list fresh.
function warmCache() {
  cachePut(buildProductsText());
}

// Runs by itself when you edit the PRODUCTS sheet: price / stock changes show on the website within seconds.
function onProductsEdit() {
  try { warmCache(); } catch (x) { cacheClear(); }
}

// Run ONCE (choose it in the dropdown and press Run): turns the speed-up on.
function installSpeedTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    const fn = t.getHandlerFunction();
    if (fn === "warmCache" || fn === "onProductsEdit") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("warmCache").timeBased().everyMinutes(5).create();
  try {
    ScriptApp.newTrigger("onProductsEdit").forSpreadsheet(PRODUCTS_FILE_ID).onEdit().create();
  } catch (x) {
    Logger.log("Timer installed. Instant refresh on edit could not be installed (" + x + "). Changes will show within 5 minutes.");
  }
  warmCache();
  Logger.log("Speed-up installed: product list refreshes every 5 minutes and when you edit the Products sheet.");
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === "products") {
    let text = cacheGet();
    if (!text) {
      text = buildProductsText();
      try { cachePut(text); } catch (x) { }
    }
    return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
  }
  return json({ ok: true, info: "ZARÉEN shop service is running." });
}

// Runs by itself when you edit the sheet by hand, so price/stock changes show straight away.
function onEdit() {
  cacheClear();
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);                               // one order at a time: no double-selling the last item
    const d = JSON.parse(e.postData.contents);
    const err = checkCustomer(d);
    if (err) return json({ ok: false, error: err });
    if (!Array.isArray(d.items) || !d.items.length || d.items.length > 30) return json({ ok: false, error: "Your cart is empty." });

    const data = readProducts();
    const byId = {};
    data.list.forEach(function (p) { byId[p.id] = p; });
    const used = {};                                    // total pieces per product (stock is per product)
    const lines = [];
    let subtotal = 0;

    for (let i = 0; i < d.items.length; i++) {
      const it = d.items[i];
      const p = byId[String(it.id)];
      if (!p || p.price <= 0) return json({ ok: false, error: "An item in your cart is no longer available." });
      const qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return json({ ok: false, error: "Invalid quantity." });
      const size = String(it.size || ""), colour = String(it.colour || "");
      if ((p.sizes.length && p.sizes.indexOf(size) < 0) || (!p.sizes.length && size)) return json({ ok: false, error: "Invalid size for " + p.name + "." });
      if ((p.colours.length && p.colours.indexOf(colour) < 0) || (!p.colours.length && colour)) return json({ ok: false, error: "Invalid colour for " + p.name + "." });
      used[p.id] = (used[p.id] || 0) + qty;
      if (used[p.id] > p.stock) return json({ ok: false, error: "Sorry, only " + p.stock + " left of " + p.name + "." });
      const unit = p.salePrice > 0 ? p.salePrice : p.price;   // price comes from the SHEET, never from the browser
      subtotal += unit * qty;
      lines.push(p.name + " | " + [size, colour].filter(Boolean).join(" / ") + " | x" + qty + " @ " + unit);
    }

    const total = subtotal + DELIVERY_FEE;
    const payment = d.payment === "Bank deposit" ? "Bank Deposit" : "Cash on Delivery";
    // older website versions also wrote the payment type into the note: remove that copy
    const note = String(d.note || "").replace(/^Payment: (Bank deposit|Cash on delivery)( \| )?/, "");
    const osh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ORDERS_TAB);
    if (!osh) return json({ ok: false, error: "Orders sheet not set up." });
    const row = osh.getLastRow() + 1;
    const now = new Date();
    const id = "ZR-" + Utilities.formatDate(now, TIMEZONE, "yyyyMMdd") + "-" + String(row - 1).padStart(4, "0");

    osh.getRange(row, 1, 1, 14).setNumberFormat("@").setValues([[
      id, Utilities.formatDate(now, TIMEZONE, "yyyy-MM-dd HH:mm"), clean(d.name, 100), clean(d.phone, 25),
      clean(d.email, 120), clean(d.city, 60), clean(d.address, 300), lines.join("\n"),
      subtotal, DELIVERY_FEE, total, payment, clean(note, 500), "New Order"
    ]]);

    Object.keys(used).forEach(function (pid) {          // reduce stock
      const p = byId[pid];
      data.sh.getRange(p.row, p.stockCol).setValue(p.stock - used[pid]);
    });
    SpreadsheetApp.flush();
    cacheClear();

    if (OWNER_EMAIL) {
      // the order is already saved here, so an email problem must not tell the customer it failed
      try {
        MailApp.sendEmail(OWNER_EMAIL, "ZARÉEN: new order " + id + " (" + payment + ")",
          "Customer: " + clean(d.name, 100) + "\nPhone: " + clean(d.phone, 25) + "\nTotal: " + total +
          "\nPayment: " + payment + "\nOpen the Orders sheet for details.");
      } catch (x) {
        Logger.log("Order " + id + " saved, but the email was not sent: " + x);
      }
    }
    return json({ ok: true, id: id, total: total });
  } catch (x) {
    return json({ ok: false, error: "Server error. Please try again." });
  } finally {
    lock.releaseLock();
  }
}

function checkCustomer(d) {
  if (!d || typeof d !== "object") return "Invalid request.";
  if (!d.name || String(d.name).trim().length < 2) return "Name is required.";
  if (!/^\+?[0-9 ()\-]{7,20}$/.test(String(d.phone || ""))) return "Invalid phone number.";
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(d.email))) return "Invalid email.";
  if (!d.city || String(d.city).trim().length < 2) return "City is required.";
  if (!d.address || String(d.address).trim().length < 8) return "Address is required.";
  return "";
}

// Trim, limit length, stop spreadsheet formula injection
function clean(v, max) {
  let s = String(v == null ? "" : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s) && !/^\+[0-9 ()\-]+$/.test(s)) s = "'" + s;
  return s;
}
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
