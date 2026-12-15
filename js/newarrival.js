// ===== EDIT THIS FILE: the "New Arrivals" section on the home page =====
// It shows a big picture (same size as the home banner) that slides in, with a slider of your new shawls below it.
//
// 1) PUT YOUR PRODUCT IDS in ids, exactly as in the ID column of your Google Sheet:
//        ids: ["P001", "P004", "P010"],
//    Want a certain colour to show first? Write it like this:  { id: "P004", colour: "Red" }
//    If you leave ids empty, the newest products (the last rows in your sheet) are shown by themselves.
//
// 2) PUT YOUR PICTURES in the gallery folder and write their names below.
//    Laptop picture: same size as your gallery-N.jpg banner pictures (about 1920 px wide).
//    Phone picture: tall, same size as your mobile-N.jpg pictures (about 900 x 1125).
//    If a picture file is missing, a plain coloured banner is shown instead, so the page never looks broken.
//
// Keep the quotes and commas exactly as they are. Set show: false to hide the whole section.
window.NEW_ARRIVALS = {
    show: true,
    ids: [
        { id: "1003", colour: "Black" },
        { id: "1003", colour: "Beige" },
        { id: "1003", colour: "Blue" },
        { id: "1034", colour: "Off-White" },
        { id: "1034", colour: "ReMixd" },
        { id: "1034", colour: "BlackIvory" },
        { id: "1003", colour: "Grey" },
        { id: "1003", colour: "Brown" },
        { id: "1003", colour: "Burgundy" },

    ],
    howMany: 12, // most shawls in the slider
    autoSlideSeconds: 4, // 0 = do not move by itself (phones never move by themselves)

    image: "gallery/new-winter/new.png", // laptop picture
    mobileImage: "gallery/new-arrivals-m.jpg", // phone picture

    // Text on top of the picture. If your picture already has words on it, set overlay: false.
    overlay: true,
    title: "New Arrivals",
    text: "Fresh shawls, just landed in the store.",
    button: "See what's new",
    link: "#new-arrivals", // "#new-arrivals" scrolls to the slider below; or write a page, e.g. "shop.html"

    navLabel: "New Arrivals", // the link at the top of every page
    sliderTitle: "Just arrived",
    moreText: "View all",
    moreLink: "shop.html?cat=All"
};