// ===== EDIT THIS FILE: the SEASON collection (home page + the link at the top of every page) =====
// When the season changes, change ONLY the name below, for example "Summer", "Spring", "Autumn" or "Eid".
// The name is used everywhere:
//     top of every page:  "Winter Collection"
//     home page picture:  "New Winter Collection"
//     slider title:       "Winter shawls"
// Anywhere you write {season} in the texts below, the name is put in automatically.
//
// 1) PUT YOUR PRODUCT IDS in ids, exactly as in the ID column of your Google Sheet:
//        ids: ["P002", "P007"],
//    You can also use a whole category instead: category: "Pure Pashmina"  (must match the Category in your sheet).
//    If both are empty, shawls whose name, category or description contains one of the words in keywords are shown
//    by themselves (separate the words with | ). Change keywords when the season changes.
//
// 2) PUT YOUR PICTURES in the gallery folder and write their names below
//    (laptop about 1920 x 800, phone about 900 x 1125). A missing picture shows a plain coloured banner.
//    For the next season you can keep the same file names and just replace the pictures.
//
// Keep the quotes and commas exactly as they are. Set show: false to hide the season everywhere.
window.SEASON = {
    show: true,
    name: "Winter", // <<< CHANGE THIS when the season changes

    ids: [
        { id: "1002", colour: "Black" },
        { id: "1002", colour: "Grey" },
        { id: "1006", colour: "Maroon" },
        { id: "1006", colour: "Peach" },
        { id: "1002", colour: "Royal Blue" },
        { id: "1002", colour: "Taupe" },
        { id: "1002", colour: "Ivory White" },
    ],
    category: "",
    keywords: "winter|wool|pashmina|cashmere|velvet|khaani|khani|kani|fur",
    howMany: 12,
    autoSlideSeconds: 5, // 0 = do not move by itself (phones never move by themselves)

    image: "gallery/new-winter/wint.png", // laptop picture
    mobileImage: "gallery/winter-m.jpg", // phone picture

    // Leave title / navLabel / sliderTitle empty ("") to use the automatic ones shown in the comments.
    overlay: true, // if your picture already has words on it, set overlay: false
    title: "", // automatic: New {season} Collection
    text: "Chosen for the {season} season.",
    button: "Shop {season} shawls",
    link: "#season-list", // "#season-list" scrolls to the slider below; or write a page, e.g. "shop.html"

    navLabel: "", // the link at the top of every page. Automatic: {season} Collection
    sliderTitle: "", // automatic: {season} shawls
    moreText: "View all",
    moreLink: "shop.html?cat=All"
};