// ===== EDIT THIS FILE: the "New Winter Collection" section on the home page =====
// A big picture (same size as the home banner) that slides in, with a slider of your winter shawls below it.
//
// 1) PUT YOUR PRODUCT IDS in ids, exactly as in the ID column of your Google Sheet:
//        ids: ["P002", "P007"],
//    You can also use a whole category instead: category: "Pure Pashmina"  (must match the Category in your sheet).
//    If both are empty, shawls with words like winter, wool, pashmina, cashmere or velvet in their name or
//    description are shown by themselves.
//
// 2) PUT YOUR PICTURES in the gallery folder and write their names below
//    (laptop about 1920 px wide, phone about 900 x 1125). A missing picture shows a plain coloured banner.
//
// Keep the quotes and commas exactly as they are. Set show: false to hide the whole section.
window.WINTER_COLLECTION = {
    show: true,
    ids: [],
    category: "",
    howMany: 12,
    autoSlideSeconds: 5,

    image: "gallery/winter.jpg",
    mobileImage: "gallery/winter-m.jpg",

    overlay: true,
    title: "New Winter Collection",
    text: "Pashmina, wool and velvet shawls for the cold season.",
    button: "Shop winter shawls",
    link: "#winter-collection",

    sliderTitle: "Winter shawls",
    moreText: "View all",
    moreLink: "shop.html?cat=All"
};