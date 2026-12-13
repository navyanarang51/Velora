// Wishlist storage and toast (previously wishlist.js).
import { useRef, useState } from "react";

const WISHLIST_KEY = "veloraWishlist";

function getWishlist() {
    try {
        const items = JSON.parse(localStorage.getItem(WISHLIST_KEY));
        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}

function saveWishlist(items) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
}

export function useWishlist() {
    const [items, setItems] = useState(getWishlist);
    const [toast, setToast] = useState(null); // no toast element until the first message
    const timer = useRef();

    function showToast(message) {
        setToast({ message, show: true });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast({ message, show: false }), 2500);
    }

    function toggle(product) {
        if (!product.id || !product.name || !product.image || !Number.isFinite(product.price)) {
            showToast("Unable to save this product.");
            return;
        }

        const current = getWishlist();

        if (current.some(item => item.id === product.id)) {
            saveWishlist(current.filter(item => item.id !== product.id));
            showToast("Removed from Wishlist");
        } else {
            current.push(product);
            saveWishlist(current);
            showToast("Added to Wishlist ♡");
        }

        setItems(getWishlist());
    }

    function remove(id) {
        saveWishlist(getWishlist().filter(item => item.id !== id));
        setItems(getWishlist());
        showToast("Removed from Wishlist");
    }

    const isSaved = id => items.some(item => item.id === id);

    return { items, isSaved, toggle, remove, toast, showToast };
}
