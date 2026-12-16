// ===== EDIT THIS FILE to change the home page text and pictures =====
// Pictures: put the file in the images folder and write its path, e.g. image: "images/story.jpg"
// Leave image: "" for no picture. Small round pictures: icon: "card" | "swap" | "shield" | "chat" | "bag" | "form" | "phone" | "box" (remove icon: for none). Set show: false to hide a whole section.
// Keep the quotes and commas exactly as they are.
window.FEATURES = {
    // Category dropdown under "Shop". Leave groups empty for one list, or split it like this:
    // groups: [{ title: "Unstitched", categories: ["Lawn", "Khaddar"] }, { title: "Winter", categories: ["Shawls"] }]
    // (category names must match your Google Sheet)
    menu: { groups: [] },

    // Numbers strip under the home page photos. Product and category counts are added by themselves.
    strip: { show: true, items: ["Replacement available", "Chat with us on WhatsApp"] },

    footer: {
        logo: "images/logo.png",
        about: "ZARÉEN brings you clothing chosen with care, for the art of timeless beauty.",
        // paste your page links; an empty one is not shown (WhatsApp is added from config.js)
        social: { facebook: "https://www.facebook.com/share/1FjtyrGthG/", instagram: "https://www.instagram.com/zeenatshawls0?knvt=bjBzZnM1Y3VkaHVk", tiktok: "https://www.tiktok.com/@zeenat.shawls?_r=1&_t=ZS-9CHPNmybvPy", youtube: "" }
    },

    // needsBank: true = this bar only appears once you have filled in at least one account in js/bank.js
    announcement: { show: true, needsBank: true, text: "Pay by bank deposit? Send us your payment screenshot on WhatsApp", link: "shop.html" },

    saleBanner: { show: false, title: "Sale is on", text: "Selected designs at lower prices.", button: "Shop now", link: "shop.html", image: "" },

    // All your categories on the home page, shown as boxes (they link to the shop page)
    categories: { show: true, title: "Shop by category", text: "Find your shawl by collection." },

    // The links at the top of every page: [Season] Collection, New Arrivals, Featured Products. show: false hides them.
    topbar: { show: true },

    featured: {
        show: true,
        title: "Featured shawls",
        navLabel: "Featured Products", // the link at the top of every page
        // Write product ids from your Google Sheet, e.g. ["P001", "P004"].
        // Leave empty to show sale items first, then the newest.
        ids: [],
        howMany: 8,
        autoSlideSeconds: 4 // 0 = do not move by itself
    },

    why: {
        show: true,
        title: "Why shop with ZARÉEN",
        image: "",
        items: [
            { icon: "card", title: "Choose how to pay", text: "Pick your payment method at checkout." },
            { icon: "swap", title: "Easy replacement", text: "Want something else? We can replace it with a different product." },
            { icon: "shield", title: "Damage is covered", text: "Send us photos of a damaged item for a refund or replacement." },
            { icon: "chat", title: "Real help", text: "Ask about size or colour on WhatsApp before you order." }
        ]
    },

    story: { show: true, title: "A Heritage of Craftsmanship", text: "ZARÉEN brings you clothing chosen with care, for the art of timeless beauty.", image: "" },

    steps: {
        show: true,
        title: "How ordering works",
        items: [
            { icon: "bag", title: "Choose", text: "Pick your design, size and colour." },
            { icon: "form", title: "Order", text: "Fill in your delivery details at checkout." },
            { icon: "phone", title: "Confirm", text: "We contact you to confirm the order." },
            { icon: "box", title: "Receive", text: "Your parcel is delivered to your address." }
        ]
    },

    // Add as many pictures as you like: { image: "images/look1.jpg", caption: "Eid edit" }
    lookbook: { show: true, title: "Lookbook", pictures: [] },

    faq: {
        show: true,
        title: "Questions",
        items: [
            { q: "How do I pay?", a: "Choose your method at checkout. For bank deposit, send a screenshot of the payment to us on WhatsApp and we will contact you." },
            { q: "How do I choose my size?", a: "Open the size guide on the product page, or ask us on WhatsApp." },
            { q: "Can I change my item?", a: "A product that is not damaged can be replaced with a different one. Message us on WhatsApp." }
        ]
    }
};