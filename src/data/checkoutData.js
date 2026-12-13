// Order summary maths (previously part of checkout.js).
const CART_KEY = "veloraCart";
const SETTINGS_KEY = "veloraCartSettings";

export const formatPrice = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

export function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

export function getSettings() {
    try {
        return JSON.parse(
            localStorage.getItem(SETTINGS_KEY) || "{}"
        ) || {};
    } catch {
        return {};
    }
}

export function getQuantity(item) {
    return Math.max(1, Number(item.quantity) || 1);
}

export function getPrice(item) {
    return Math.max(0, Number(item.price) || 0);
}

export function calculateTotals(cart) {
    const subtotal = cart.reduce((sum, item) => {
        return sum + getPrice(item) * getQuantity(item);
    }, 0);

    const discount = 0;

    const shipping =
        subtotal === 0 || subtotal >= 5000 ? 0 : 199;

    const settings = getSettings();
    const giftWrap = settings.giftWrap ? 149 : 0;

    const total = subtotal - discount + shipping + giftWrap;

    return {
        subtotal,
        discount,
        shipping,
        giftWrap,
        total
    };
}
