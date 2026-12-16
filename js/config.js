// ===== EDIT THIS FILE ONLY — your shop settings =====
// Name, phone, email, WhatsApp and address are used on EVERY page (header, footer, contact, policies, checkout).
window.SHOP = {
    NAME: "ZARÉEN",
    TAGLINE: "The Art of Timeless Beauty",
    APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbyo0Ips4REJ3J5Lc53YlUL_c4evIx4PHvP-HOnkiYrJVwYGnqz2t8JnyFP6PIdleyjy/exec", // paste your Apps Script Web app URL (ends in /exec) between the quotes
    // FAST route for the product list (Vercel keeps a copy ready, see api/products.js). If it is not available
    // (for example when testing on your own computer) the shop automatically asks Google directly instead.
    PRODUCTS_API: "/api/products",
    CURRENCY: "PKR",
    // Currency button at the top of every page (PKR / US dollar).
    // USD_RATE = how many rupees are 1 US dollar TODAY. Change this number whenever the rate changes.
    // Set it to 0 to hide the button. Orders are always charged in PKR; dollars are shown for reference.
    USD_RATE: 280,
    MAX_QTY: 10, // most pieces of one item per order

    // Product video (YouTube link in the "Video" column of your Products sheet).
    // The video is shown a little bigger than its frame so YouTube's title and logo fall outside the frame and are cut off.
    // 1.3 is right for videos made 3:4 (1080 x 1440). If you upload phone videos (9:16, 1080 x 1920) write 1.35.
    VIDEO_ZOOM: 1.3,

    // Contact details
    PHONE: "+92 305 8946649",
    WHATSAPP: "923058946649", // digits only: country code 92 + number without the leading 0
    EMAIL: "atzareen@gmail.com",
    ADDRESS: "Jadoon Plaza, Phase 2, Mandia, Atd",

    // Size guide (opens from the "Size guide" link on products that have sizes).
    // Edit the numbers below so they match YOUR clothes. Measurements are in inches.
    // Optional: to show your own chart picture instead of the table, put the file in the images folder
    // and write its path in "image", for example "images/size-guide.jpg". Customers can tap it to zoom.
    SIZE_GUIDE: {
        note: "Body measurements in inches. Fit can vary slightly by design, so choose the size closest to your measurements.",
        columns: ["Size", "Bust", "Waist", "Hips"],
        rows: [
            ["S", "34–35", "27–28", "36–37"],
            ["M", "36–37", "29–30", "38–39"],
            ["L", "38–40", "31–33", "40–42"],
            ["XL", "41–43", "34–36", "43–45"]
        ],
        image: ""
    },

    // Photos that slide in the red area on the home page (put the files in the gallery folder)
    GALLERY_IMAGES: [
        "gallery/gallery-1.jpg", "gallery/gallery-2.jpg", "gallery/gallery-3.jpg", "gallery/gallery-4.jpg",
        "gallery/gallery-5.jpg", "gallery/gallery-6.jpg", "gallery/gallery-7.jpg", "gallery/gallery-8.jpg"
    ],
    // Tall photos for phones (portrait, about 900 x 1125). Optional: if one is missing, the wide photo is used.
    GALLERY_MOBILE_IMAGES: [
        "gallery/mobile-1.jpg", "gallery/mobile-2.jpg", "gallery/mobile-3.jpg", "gallery/mobile-4.jpg",
        "gallery/mobile-5.jpg", "gallery/mobile-6.jpg", "gallery/mobile-7.jpg", "gallery/mobile-8.jpg"
    ],
    SLIDE_SECONDS: 4
};