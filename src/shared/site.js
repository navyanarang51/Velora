// Behaviour shared by the home and shop pages (previously script.js).
import { useEffect, useLayoutEffect, useState } from "react";

export function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("veloraCart")) || [];
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        return [];
    }
}

// Adds { name, price, category, image } to the saved cart, then opens the bag.
// Visitors who are not logged in are sent to the login page instead.
export function addProductToBag(product, loggedIn, onAdded) {
    if (!loggedIn) {
        localStorage.setItem("veloraPendingProduct", product.name);
        window.location.href = "login.html";
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.name === product.name);

    if (existing) {
        existing.quantity = (Number(existing.quantity) || 0) + 1;
    } else {
        cart.push({
            name: product.name,
            price: Number(product.price),
            category: product.category,
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem("veloraCart", JSON.stringify(cart));
    onAdded(`${product.name} added to your bag ✦`);

    setTimeout(() => {
        window.location.href = "cart.html";
    }, 600);
}

// Bag count is always read from the actual cart.
function readBagCount() {
    const totalQuantity = getCart().reduce((sum, item) => {
        return sum + Math.max(0, Number(item.quantity) || 0);
    }, 0);

    localStorage.setItem("veloraBag", String(totalQuantity));
    return totalQuantity;
}

export function useSite() {
    const [bagCount, setBagCount] = useState(readBagCount);
    const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem("veloraLoggedIn") === "true");
    const [theme, setTheme] = useState(() => localStorage.getItem("veloraTheme") || "light");
    const [toast, setToast] = useState({ message: "", show: false });

    useLayoutEffect(() => {
        document.body.classList.toggle("dark-mode", theme === "dark");
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    useEffect(() => {
        // Loader: the page is marked as loaded 3 seconds after the load event.
        const onLoad = () => {
            setTimeout(() => document.body.classList.add("loaded"), 3000);
        };

        // Keep the bag count in sync if the cart changes in another tab.
        const onStorage = event => {
            if (event.key === "veloraCart" || event.key === "veloraBag") {
                setBagCount(readBagCount());
            }
        };

        window.addEventListener("load", onLoad);
        window.addEventListener("storage", onStorage);
        return () => {
            window.removeEventListener("load", onLoad);
            window.removeEventListener("storage", onStorage);
        };
    }, []);

    function showToast(message) {
        setToast({ message, show: true });
        setTimeout(() => setToast(current => ({ ...current, show: false })), 2200);
    }

    function toggleTheme() {
        const next = theme === "light" ? "dark" : "light";
        localStorage.setItem("veloraTheme", next);
        setTheme(next);
    }

    function logout() {
        localStorage.removeItem("veloraLoggedIn");
        setLoggedIn(false);
        showToast("You have been logged out.");
    }

    function addToBag(product) {
        addProductToBag(product, loggedIn, message => {
            setBagCount(readBagCount());
            showToast(message);
        });
    }

    return { bagCount, loggedIn, logout, theme, toggleTheme, toast, addToBag };
}
