import { useLayoutEffect, useState } from "react";
import { mount } from "../shared/mount.js";
import { CartItems, Recommendations, SavedItems } from "../components/cartLists.jsx";
import {
    GIFT_WRAP_PRICE, SETTINGS_KEY, SHIPPING_THRESHOLD, formatPrice, itemKey,
    loadCartData, recommendationProducts, shippingCost, shippingMessage, storeCartData
} from "../data/cartData.js";

function CartPage() {
    const [data, setData] = useState(loadCartData);
    // Lists are rebuilt after every change, which also replays the CSS entry animation.
    const [version, setVersion] = useState(0);
    const [notice, setNotice] = useState(null);
    const { cart, saved, wishlist, settings } = data;

    const showNotice = setNotice;

    function store(next) {
        try {
            storeCartData(next);
        } catch (error) {
            showNotice("Your browser couldn't save these changes. Check its storage settings.");
            console.error("VELORA storage error:", error);
        }
    }

    function commit(changes) {
        const next = { ...data, ...changes };
        store(next);
        setData(next);
        setVersion(value => value + 1);
    }

    useLayoutEffect(() => store(data), []);

    const without = (list, index) => list.filter((_, position) => position !== index);

    function changeQuantity(index, change) {
        const item = cart[index];
        if (!item) return;

        const next = item.quantity + change;
        if (next < 1) return;
        if (item.stock !== null && next > item.stock) {
            showNotice("That quantity exceeds the available stock recorded for this item.");
            return;
        }

        commit({ cart: cart.map((entry, position) => position === index ? { ...entry, quantity: next } : entry) });
    }

    function changeVariant(index, type, value) {
        if (!cart[index]) return;

        const item = { ...cart[index], [type]: value };
        let next = cart.map((entry, position) => position === index ? item : entry);

        // Merge identical product/size/colour combinations.
        const key = itemKey(item);
        const duplicateIndex = next.findIndex((candidate, position) => position !== index && itemKey(candidate) === key);
        if (duplicateIndex !== -1) {
            next[duplicateIndex] = { ...next[duplicateIndex], quantity: next[duplicateIndex].quantity + item.quantity };
            next = without(next, index);
        }

        commit({ cart: next });
    }

    function removeItem(index) {
        if (!cart[index]) return;
        const name = cart[index].name;
        commit({ cart: without(cart, index) });
        showNotice(`${name} removed from your bag.`);
    }

    function saveForLater(index) {
        const item = cart[index];
        if (!item) return;
        const alreadySaved = saved.some(entry => itemKey(entry) === itemKey(item));
        commit({
            cart: without(cart, index),
            saved: alreadySaved ? saved : [...saved, { ...item, quantity: 1 }]
        });
        showNotice(`${item.name} saved for later.`);
    }

    function moveToWishlist(index) {
        const item = cart[index];
        if (!item) return;

        const { id, name, price, image, category, size, color } = item;
        const existing = wishlist.find(entry => String(entry.id || entry.productId || entry.name) === id);

        commit({
            cart: without(cart, index),
            wishlist: existing ? wishlist : [...wishlist, { id, name, price, image, category, size, color }]
        });
        showNotice(`${item.name} moved to your wishlist.`);
    }

    function restoreSavedItem(index) {
        const item = saved[index];
        if (!item) return;
        const existing = cart.find(entry => itemKey(entry) === itemKey(item));

        commit({
            cart: existing
                ? cart.map(entry => entry === existing ? { ...entry, quantity: entry.quantity + 1 } : entry)
                : [...cart, { ...item, quantity: 1 }],
            saved: without(saved, index)
        });
        showNotice(`${item.name} moved back to your bag.`);
    }

    function removeSavedItem(index) {
        if (!saved[index]) return;
        commit({ saved: without(saved, index) });
    }

    function addRecommendation(productId) {
        const product = recommendationProducts.find(item => item.id === productId);
        if (!product) return;

        const already = cart.find(item => item.id === product.id && !item.size && !item.color);

        commit({
            cart: already
                ? cart.map(entry => entry === already ? { ...entry, quantity: entry.quantity + 1 } : entry)
                : [...cart, { ...product, quantity: 1, size: "", color: "" }]
        });
        showNotice(`${product.name} added to your bag. Choose a size and colour if required.`);
    }

    function toggleGiftWrap(event) {
        commit({ settings: { ...settings, giftWrap: event.target.checked } });
    }

    function editGiftMessage(event) {
        const next = { ...settings, giftMessage: event.target.value.slice(0, 180) };
        setData({ ...data, settings: next });
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        } catch (error) {
            console.warn("Could not save gift message", error);
        }
    }

    function checkout() {
        if (!cart.length) {
            showNotice("Your bag is empty. Explore the collection to find your next favourite piece.");
            return;
        }

        const hasRequiredVariant = cart.some(item =>
            (item.sizes.length && !item.size) || (item.colors.length && !item.color)
        );
        if (hasRequiredVariant) {
            showNotice("Please choose a size and colour for each item that offers those options before checkout.");
            return;
        }

        if (localStorage.getItem("veloraLoggedIn") !== "true") {
            localStorage.setItem("redirectAfterLogin", "cart.html");
            window.location.href = "login.html";
            return;
        }

        window.location.href = "checkout.html";
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = shippingCost(subtotal);
    const gift = settings.giftWrap ? GIFT_WRAP_PRICE : 0;
    const percent = Math.min(100, (subtotal / SHIPPING_THRESHOLD) * 100);

    return (
        <>
            <header className="site-header">
                <a href="index.html" className="logo" aria-label="VELORA homepage">
                    velora
                    <span>.</span>
                </a>
                <nav aria-label="Main navigation">
                    <a href="index.html#new">New In</a>
                    {" "}
                    <a href="index.html#shop">Shop</a>
                    {" "}
                    <a href="index.html#edit">The Edit</a>
                    {" "}
                    <a href="index.html#story">About</a>
                </nav>
                <a href="index.html#shop" className="continue">
                    {"CONTINUE SHOPPING "}
                    <span aria-hidden="true">↗</span>
                </a>
            </header>
            <main>
                <section className="cart-head">
                    <p className="eyebrow">YOUR VELORA BAG</p>
                    <h1>
                        {"Your "}
                        <em>pieces.</em>
                    </h1>
                    <p className="cart-intro">Considered choices. Pieces to keep coming back to.</p>
                </section>
                <div id="cart-notice" className="cart-notice" role="status" aria-live="polite" hidden={notice === null}>{notice}</div>
                <section className="shipping-perk" aria-label="Free shipping progress">
                    <div className="shipping-copy">
                        <span className="shipping-icon" aria-hidden="true">✳</span>
                        <div>
                            <p className="shipping-title">A LITTLE SOMETHING ON US</p>
                            <p id="shipping-progress-message">{shippingMessage(subtotal)}</p>
                        </div>
                    </div>
                    <div id="shipping-progress" className="progress-track" role="progressbar" aria-label="Progress towards free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(percent)}>
                        <span id="shipping-progress-fill" style={{ width: `${percent}%` }} />
                    </div>
                </section>
                <section className="cart-layout" aria-label="Shopping bag and order summary">
                    <div className="cart-column">
                        <div className="cart-column-head">
                            <h2>YOUR SELECTION</h2>
                            <span>PRICE IN INR</span>
                        </div>
                        <div className="cart-items" id="cart-items" aria-live="polite">
                                <CartItems
                                    key={version}
                                    cart={cart}
                                    onQuantity={changeQuantity}
                                    onVariant={changeVariant}
                                    onSave={saveForLater}
                                    onWishlist={moveToWishlist}
                                    onRemove={removeItem}
                                />
                            </div>
                        <section className="gift-panel" aria-labelledby="gift-heading">
                            <div className="gift-heading-row">
                                <span className="gift-icon" aria-hidden="true">✧</span>
                                <div>
                                    <p className="eyebrow">A THOUGHTFUL EXTRA</p>
                                    <h2 id="gift-heading">Make it a gift.</h2>
                                </div>
                            </div>
                            <label className="gift-toggle-row">
                                <span className="gift-copy">
                                    <strong>Signature gift packaging</strong>
                                    {" "}
                                    <small>Wrapped with care, ready to give.</small>
                                </span>
                                {" "}
                                <span className="gift-price">₹149</span>
                                {" "}
                                <input id="gift-wrap-toggle" type="checkbox" aria-label="Add signature gift packaging" checked={settings.giftWrap} onChange={toggleGiftWrap} />
                            </label>
                            <div id="gift-message-wrap" className="gift-message-wrap" hidden={!settings.giftWrap}>
                                <label htmlFor="gift-message">
                                    {"PERSONAL MESSAGE "}
                                    <span>(OPTIONAL)</span>
                                </label>
                                {" "}
                                <textarea id="gift-message" rows="3" maxLength="180" placeholder="Write a little note for them..." value={settings.giftMessage} onChange={editGiftMessage} />
                                <p className="field-note">Up to 180 characters. Saved in this browser for this demo.</p>
                            </div>
                        </section>
                        <section id="saved-section" className="saved-section" hidden={saved.length === 0}>
                            <div className="section-heading">
                                <p className="eyebrow">NOT RIGHT NOW?</p>
                                <h2>
                                    {"Saved for "}
                                    <em>later.</em>
                                </h2>
                            </div>
                            <div id="saved-items" className="saved-items">
                                    <SavedItems key={version} items={saved} onRestore={restoreSavedItem} onDelete={removeSavedItem} />
                                </div>
                        </section>
                    </div>
                    <aside className="summary">
                        <p className="label">ORDER SUMMARY</p>
                        <div className="summary-row">
                            <span>Subtotal</span>
                            <strong id="subtotal">{formatPrice(subtotal)}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <strong id="shipping-cost">{shipping === 0 ? "FREE" : formatPrice(shipping)}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Gift packaging</span>
                            <strong id="gift-wrap-cost">{gift ? formatPrice(gift) : "—"}</strong>
                        </div>
                        <p className="shipping-note">Complimentary shipping on orders of ₹5,000 or more. Otherwise, shipping is ₹199.</p>
                        <div className="summary-line" />
                        <div className="summary-total">
                            <span>Total</span>
                            <strong id="total">{formatPrice(subtotal + shipping + gift)}</strong>
                        </div>
                        <p className="tax-note">Final taxes and delivery details can be confirmed at checkout.</p>
                        <button id="checkout-btn" className="checkout" type="button" disabled={cart.length === 0} onClick={checkout}>
                            <span>PROCEED TO CHECKOUT</span>
                            <span className="checkout-arrow" aria-hidden="true">↗</span>
                        </button>
                        <div className="summary-assurance">
                            <span aria-hidden="true">◇</span>
                            <p>Thoughtfully selected. Carefully packed.</p>
                        </div>
                    </aside>
                </section>
                <section className="recommendations" aria-labelledby="recommendation-heading">
                    <div className="section-heading recommendation-heading">
                        <div>
                            <p className="eyebrow">THE REST OF THE STORY</p>
                            <h2 id="recommendation-heading">
                                {"You may "}
                                <em>also like.</em>
                            </h2>
                        </div>
                        <a href="index.html#shop" className="view-all">
                            {"VIEW ALL "}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                    <div id="recommendation-items" className="recommendation-grid">
                            <Recommendations key={version} cart={cart} onAdd={addRecommendation} />
                        </div>
                    <p className="demo-note">Recommendation products and stock figures are demo data. Connect your real catalogue for accurate availability.</p>
                </section>
                <section className="service-strip" aria-label="VELORA service">
                    <div>
                        <span>01</span>
                        <p>Curated essentials</p>
                    </div>
                    <div>
                        <span>02</span>
                        <p>Considered details</p>
                    </div>
                    <div>
                        <span>03</span>
                        <p>Made for your wardrobe</p>
                    </div>
                </section>
            </main>
            <footer>
                <a href="index.html" className="footer-logo">
                    velora
                    <span>.</span>
                </a>
                <p>Clothes you actually want to wear.</p>
                <span className="footer-note">A LITTLE MORE YOU, EVERY DAY.</span>
            </footer>
        </>
    );
}

mount(<CartPage />);
