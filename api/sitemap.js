// ===== Sitemap for Google: the main pages plus every product in your sheet =====
const getProducts = require("./products.js");
const SITE = "https://www.atzareen.store";

module.exports = async (req, res) => {
  // reuse the product list code; collect its answer instead of sending it
  let body = "";
  const box = { setHeader() {}, status() { return box; }, send(t) { body = t; }, json() {} };
  await getProducts(req, box);
  let products = [];
  try { products = JSON.parse(body).products; } catch (e) {}
  const urls = ["/", "/shop.html", "/contact.html", "/policies.html"]
    .concat(products.map((p) => "/product.html?id=" + encodeURIComponent(p.id)));
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", products.length ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store");
  res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => "<url><loc>" + SITE + u + "</loc></url>").join("\n") + "\n</urlset>\n");
};
