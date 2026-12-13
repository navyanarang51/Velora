import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { mount } from "../shared/mount.js";
import SummaryLines from "../components/SummaryLines.jsx";
import { calculateTotals, formatPrice, getCart, getSettings } from "../data/checkoutData.js";

const CART_KEY = "veloraCart";
const SETTINGS_KEY = "veloraCartSettings";
const ORDERS_KEY = "veloraOrders";

function readSummary() {
    const cart = getCart();
    return { cart, totals: calculateTotals(cart) };
}

// Delivery PIN code estimator.
function estimateDelivery(value) {
    const pin = value.trim();

    if (!pin) return "";
    if (!/^[1-9][0-9]{5}$/.test(pin)) return "Enter a valid 6-digit PIN code.";

    const start = new Date();
    start.setDate(start.getDate() + 4);

    const end = new Date();
    end.setDate(end.getDate() + 7);

    const options = { day: "numeric", month: "short" };

    return `Estimated delivery: ${start.toLocaleDateString("en-IN", options)} – ${end.toLocaleDateString("en-IN", options)}.`;
}

function CheckoutPage() {
    const [summary, setSummary] = useState(readSummary);
    const [delivery, setDelivery] = useState("");
    const formRef = useRef(null);
    const { cart, totals } = summary;

    const updateDelivery = event => setDelivery(estimateDelivery(event.target.value));

    function placeOrder(event) {
        event.preventDefault();

        const latest = readSummary();
        // Update the summary on screen before any alert appears.
        flushSync(() => setSummary(latest));

        if (latest.cart.length === 0) {
            alert("Your bag is empty. Add a product before checkout.");
            return;
        }

        const form = formRef.current;
        if (!form.reportValidity()) return;

        const customer = Object.fromEntries(new FormData(form).entries());
        const paymentInput = form.querySelector('input[name="payment"]:checked');
        const paymentMethod = paymentInput ? paymentInput.value : "COD";
        const settings = getSettings();

        const order = {
            id: "VEL-" + Date.now(),
            date: new Date().toISOString(),
            customer,
            paymentMethod,
            items: latest.cart,
            subtotal: latest.totals.subtotal,
            discount: latest.totals.discount,
            shipping: latest.totals.shipping,
            giftWrap: latest.totals.giftWrap,
            giftMessage: settings.giftMessage || "",
            total: latest.totals.total,
            status: "Placed"
        };

        let orders = [];

        try {
            orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
            if (!Array.isArray(orders)) orders = [];
        } catch {
            orders = [];
        }

        orders.push(order);

        try {
            localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
        } catch {
            alert("Unable to save your order. Please try again.");
            return;
        }

        // Clear the bag only after saving the order.
        localStorage.removeItem(CART_KEY);
        localStorage.removeItem(SETTINGS_KEY);

        alert(
            `Thank you for shopping with VELORA!\n\n` +
            `Order ID: ${order.id}\n` +
            `Total: ${formatPrice(order.total)}\n` +
            `Payment: ${paymentMethod}\n\n` +
            `Your demo order has been placed.`
        );

        window.location.href = "index.html";
    }

    return (
        <>
            <header>
                <a href="index.html" className="logo">
                    VELORA
                    <span>.</span>
                </a>
                {" "}
                <a href="cart.html" className="back-link">← BACK TO BAG</a>
            </header>
            <main>
                <p className="eyebrow">ALMOST YOURS</p>
                <h1>
                    {"Check "}
                    <em>out.</em>
                </h1>
                <div className="checkout-grid" id="checkout-grid">
                    {/* DELIVERY DETAILS */}
                    <section className="card">
                        <h2>Delivery details</h2>
                        <form id="checkout-form" ref={formRef} onSubmit={placeOrder}>
                            <label>
                                {"Full name "}
                                <input type="text" name="fullName" placeholder="Enter your full name" autoComplete="name" required />
                            </label>
                            {" "}
                            <label>
                                {"Email address "}
                                <input type="email" name="email" placeholder="Enter your email address" autoComplete="email" required />
                            </label>
                            {" "}
                            <label>
                                {"Phone number "}
                                <input type="tel" name="phone" placeholder="Enter your 10-digit phone number" pattern={"[0-9]{10}"} maxLength="10" inputMode="numeric" autoComplete="tel" required />
                            </label>
                            {" "}
                            <label>
                                {"Complete address "}
                                <input type="text" name="address" placeholder="House no., street, area" autoComplete="street-address" required />
                            </label>
                            <div className="two-col">
                                <label>
                                    {"City "}
                                    <input type="text" name="city" placeholder="Enter your city" autoComplete="address-level2" required />
                                </label>
                                {" "}
                                <label>
                                    {"PIN code "}
                                    <input type="text" id="pincode" name="pin" placeholder="6-digit PIN" pattern={"[0-9]{6}"} maxLength="6" inputMode="numeric" autoComplete="postal-code" required onChange={updateDelivery} />
                                </label>
                            </div>
                            <p id="delivery-message" className="note" aria-live="polite">{delivery}</p>
                            <label>
                                {"State "}
                                <input type="text" name="state" placeholder="Enter your state" autoComplete="address-level1" required />
                            </label>
                            <h2>Payment method</h2>
                            <label className="payment">
                                <input type="radio" name="payment" value="COD" required />
                                {" "}
                                <span>Cash on Delivery</span>
                            </label>
                            {" "}
                            <label className="payment">
                                <input type="radio" name="payment" value="UPI" required />
                                {" "}
                                <span>UPI (demo only)</span>
                            </label>
                            <p className="note">
                                This is a demo checkout. No real payment will be processed.
                            </p>
                            <button type="submit" className="primary" disabled={cart.length === 0}>
                                PLACE ORDER →
                            </button>
                        </form>
                    </section>
                    {/* ORDER SUMMARY */}
                    <aside className="card order-summary">
                        <h2>Your order</h2>
                        <div id="summary-lines">
                            <SummaryLines cart={cart} />
                        </div>
                        <div className="checkout-summary">
                            <div className="summary-row">
                                <span>Subtotal</span>
                                {" "}
                                <span id="sum-subtotal">{formatPrice(totals.subtotal)}</span>
                            </div>
                            <div className="summary-row discount-row">
                                <span>Discount</span>
                                {" "}
                                <span id="sum-discount">{formatPrice(totals.discount)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                {" "}
                                <span id="sum-shipping">{formatPrice(totals.shipping)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Gift packaging</span>
                                {" "}
                                <span id="sum-gift">{formatPrice(totals.giftWrap)}</span>
                            </div>
                            <div className="summary-row total-row">
                                <span>Total</span>
                                {" "}
                                <span id="sum-total">{formatPrice(totals.total)}</span>
                            </div>
                        </div>
                    </aside>
                </div>
                {/* ORDER CONFIRMATION */}
                <section id="confirmation" className="confirmation card" hidden>
                    <h2>Order placed! ♡</h2>
                    <p id="order-id" />
                    <p>
                        {"Total: "}
                        <strong id="confirmed-total" />
                    </p>
                    <a href="index.html" className="primary">CONTINUE SHOPPING</a>
                </section>
                {/* EMPTY CART */}
                <section id="empty-state" className="empty card" hidden>
                    <h2>Your bag is empty.</h2>
                    <p>Your next favourite piece is waiting.</p>
                    <a href="index.html" className="primary">CONTINUE SHOPPING</a>
                </section>
            </main>
        </>
    );
}

mount(<CheckoutPage />);
