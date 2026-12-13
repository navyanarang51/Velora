// Cart constants, storage and pricing (previously the top half of cart.js).
export const CART_KEY = "veloraCart";
export const WISHLIST_KEY = "veloraWishlist";
export const SAVED_KEY = "veloraSavedForLater";
export const SETTINGS_KEY = "veloraCartSettings";
export const SHIPPING_THRESHOLD = 5000;
export const GIFT_WRAP_PRICE = 149;

export const recommendationProducts = [
    {
        id: "velora-recommend-cloud-dress",
        name: "Cloud Dress",
        price: 7900,
        category: "DRESSES",
        image: "images/dress.jpg",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Ivory", "Black", "Mocha"],
        stock: 6
    },
    {
        id: "velora-recommend-sculpted-skirt",
        name: "Sculpted Skirt",
        price: 3200,
        category: "BOTTOMS",
        image: "images/skirt.jpg",
        sizes: ["XS", "S", "M", "L"],
        colors: ["Espresso", "Ivory"],
        stock: 4
    },
    {
        id: "velora-recommend-denim",
        name: "Everyday Denim",
        price: 2800,
        category: "DENIM",
        image: "images/jeans.jpg",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Blue", "Black"],
        stock: 8
    },
    {
        id: "velora-recommend-heels",
        name: "The Evening Heel",
        price: 4500,
        category: "SHOES",
        image: "images/heels.jpg",
        sizes: ["36", "37", "38", "39", "40", "41"],
        colors: ["Black", "Nude"],
        stock: 3
    }
];

function readArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch (error) {
        console.warn(`VELORA: could not read ${key}`, error);
        return [];
    }
}

function readSettings() {
    try {
        const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
        return {
            giftWrap: Boolean(value.giftWrap),
            giftMessage: typeof value.giftMessage === "string" ? value.giftMessage : ""
        };
    } catch {
        return { giftWrap: false, giftMessage: "" };
    }
}


function normalizeProduct(item) {
    const safe = item && typeof item === "object" ? item : {};
    return {
        id: String(safe.id || safe.productId || safe.name || `velora-${Math.random().toString(36).slice(2, 9)}`),
        name: String(safe.name || safe.product || "VELORA piece"),
        price: Math.max(0, Number(safe.price) || 0),
        quantity: Math.max(1, Math.floor(Number(safe.quantity) || 1)),
        image: String(safe.image || "images/dress.jpg"),
        category: String(safe.category || "VELORA"),
        size: String(safe.size || ""),
        color: String(safe.color || safe.colour || ""),
        sizes: Array.isArray(safe.sizes) ? safe.sizes.map(String) : [],
        colors: Array.isArray(safe.colors) ? safe.colors.map(String) : (Array.isArray(safe.colours) ? safe.colours.map(String) : []),
        stock: Number.isFinite(Number(safe.stock)) && safe.stock !== "" && safe.stock !== null ? Math.max(0, Number(safe.stock)) : null
    };
}

export function loadCartData() {
    return {
        cart: readArray(CART_KEY).map(normalizeProduct),
        saved: readArray(SAVED_KEY).map(normalizeProduct),
        wishlist: readArray(WISHLIST_KEY),
        settings: readSettings()
    };
}

export function storeCartData({ cart, saved, wishlist, settings }) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

export function shippingCost(subtotal) {
    return subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 199;
}

export function shippingMessage(subtotal) {
    if (subtotal >= SHIPPING_THRESHOLD) return "You've unlocked complimentary shipping.";
    if (subtotal === 0) return `Add ${formatPrice(SHIPPING_THRESHOLD)} to unlock complimentary shipping.`;
    return `Add ${formatPrice(SHIPPING_THRESHOLD - subtotal)} more to unlock free shipping.`;
}

export function itemKey(item) {
    return `${item.id}::${item.size}::${item.color}`;
}
