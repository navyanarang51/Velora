import { useState } from "react";
import { mount } from "../shared/mount.js";
import OrderCard, { getStageIndex, stages } from "../components/OrderCard.jsx";

const ORDERS_KEY = "veloraOrders";

function readOrders() {
    try {
        const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
        return Array.isArray(orders) ? orders : [];
    } catch {
        return [];
    }
}

function OrdersPage() {
    const [orders, setOrders] = useState(readOrders);

    // Demo tracking: move one order to its next stage.
    function advance(order) {
        const latestOrders = readOrders();
        const orderIndex = latestOrders.findIndex(savedOrder => savedOrder.id === order.id);
        if (orderIndex === -1) return;

        const latestIndex = getStageIndex(latestOrders[orderIndex].status);

        if (latestIndex < stages.length - 1) {
            latestOrders[orderIndex].status = stages[latestIndex + 1];
            localStorage.setItem(ORDERS_KEY, JSON.stringify(latestOrders));
            setOrders(readOrders());
        }
    }

    return (
        <>
            <header className="navbar">
                <a href="index.html" className="logo">
                    VELORA
                    <span>.</span>
                </a>
                <nav>
                    <a href="index.html">HOME</a>
                    {" "}
                    <a href="cart.html">MY BAG</a>
                </nav>
            </header>
            <main className="page-container">
                <section className="page-heading">
                    <p className="eyebrow">YOUR VELORA ACCOUNT</p>
                    <h1>
                        {"My "}
                        <em>orders.</em>
                    </h1>
                    <p className="subtitle">
                        Every order, every detail, all in one place.
                    </p>
                </section>
                <section id="orders-container" className="orders-container">
                    {orders.slice().reverse().map((order, index) => (
                        <OrderCard key={index} order={order} onAdvance={advance} />
                    ))}
                </section>
                <section id="empty-orders" className="empty-orders" hidden={orders.length !== 0}>
                    <div className="empty-icon">♡</div>
                    <h2>Nothing here just yet.</h2>
                    <p>Your future favourites are waiting to be discovered.</p>
                    <a href="index.html" className="primary-button">
                        {" "}
                        EXPLORE COLLECTIONS →
                        {" "}
                    </a>
                </section>
                <p className="demo-note">
                    This is a demo order tracker. Tracking updates are simulated and are not connected to a real delivery service.
                </p>
            </main>
            <footer>
                <a href="index.html" className="footer-logo">VELORA.</a>
                <p>More than fashion — it's your style.</p>
            </footer>
        </>
    );
}

mount(<OrdersPage />);
