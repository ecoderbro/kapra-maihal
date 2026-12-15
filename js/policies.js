// ===== EDIT THIS FILE to change or add policies =====
// To add one, copy a block { id, title, text: [...] } and give it a new id.
window.POLICIES = [
    { id: "payment", title: "Payment", text: [
        "You choose your payment method at checkout.",
        "For bank deposit, take a screenshot or photo of the payment and send it to us on WhatsApp. We will then contact you."] },
    { id: "delivery", title: "Delivery", text: [
        "A flat delivery fee may be added to your order. Any fee is shown in your cart and at checkout before you order.",
        "After you order, we contact you to confirm your order and delivery details."] },
    { id: "returns", title: "Returns and replacement", text: [
        "No refund is given for a product that is not damaged.",
        "A product that is not damaged can be replaced with a different one. Message us on WhatsApp to arrange it.",
        "If your product arrives damaged, send us photos on WhatsApp as soon as you receive it, so we can arrange a refund or a replacement."] },
    { id: "orders", title: "Orders, prices and stock", text: [
        "Prices and stock are checked again when you place an order.",
        "An order depends on the item being available. We will contact you if there is a problem with it.",
        "To change or cancel an order, message us as soon as possible."] },
    { id: "colours", title: "Colours and sizes", text: [
        "Colours can look a little different on different screens.",
        "Please check the size guide before ordering. Fit can vary slightly by design."] },
    { id: "privacy", title: "Privacy", text: [
        "When you order, we collect your name, phone number, city, address, and your email and note if you add them.",
        "We use these details to confirm and deliver your order. Orders are stored using Google Sheets.",
        "Your cart and recently viewed items are saved in your own browser. If you leave \"Remember my details\" ticked at checkout, your name, phone, city and address are also saved in your own browser for next time. You can untick it at any time."] }
];
