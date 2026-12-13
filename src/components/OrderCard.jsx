import { useState } from "react";

export const stages = ["Placed", "Confirmed", "Packed", "Shipped", "Delivered"];

export function getStageIndex(status) {
    const index = stages.findIndex(
        stage => stage.toLowerCase() === String(status || "Placed").toLowerCase()
    );
    return index === -1 ? 0 : index;
}

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function getOrderTotal(order) {
    if (order.total !== undefined && Number.isFinite(Number(order.total))) {
        return Number(order.total);
    }

    const items = Array.isArray(order.items) ? order.items : [];

    const subtotal = items.reduce((sum, item) => {
        return sum +
            Math.max(0, Number(item.price) || 0) *
            Math.max(1, Number(item.quantity) || 1);
    }, 0);

    return subtotal
        - (Number(order.discount) || 0)
        + (Number(order.shipping) || 0)
        + (Number(order.giftWrap) || 0);
}

function formatDate(dateValue) {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function ProductImage({ src, alt }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) return <div className="product-image-placeholder">♡</div>;

    return <img className="product-image" src={src} alt={alt} onError={() => setFailed(true)} />;
}

function OrderProducts({ items }) {
    if (items.length === 0) {
        return (
            <div className="order-products">
                <p className="product-meta">No product details available.</p>
            </div>
        );
    }

    return (
        <div className="order-products">
            {items.map((item, index) => {
                const quantity = Math.max(1, Number(item.quantity) || 1);
                const price = Math.max(0, Number(item.price) || 0);

                let metaText = `Qty: ${quantity}`;
                if (item.size) metaText += ` · Size: ${item.size}`;
                if (item.color) metaText += ` · Colour: ${item.color}`;

                return (
                    <div className="order-product" key={index}>
                        <ProductImage src={item.image || item.img || ""} alt={item.name || item.title || "Product"} />
                        <div className="product-info">
                            <h4 className="product-name">{item.name || item.title || "VELORA Product"}</h4>
                            <p className="product-meta">{metaText}</p>
                        </div>
                        <strong className="product-price">{money(price * quantity)}</strong>
                    </div>
                );
            })}
        </div>
    );
}

function OrderDetails({ order }) {
    const customer = order.customer || {};
    const itemCount = (order.items || []).reduce(
        (sum, item) => sum + Math.max(1, Number(item.quantity) || 1),
        0
    );

    const details = [
        ["Payment method", order.paymentMethod || "Not specified"],
        ["Items", itemCount],
        ["Deliver to", customer.city || "Address unavailable"]
    ];

    return (
        <div className="order-details">
            {details.map(([label, value]) => (
                <div className="detail-block" key={label}>
                    <p className="detail-label">{label}</p>
                    <p className="detail-value">{String(value)}</p>
                </div>
            ))}
        </div>
    );
}

function Timeline({ order }) {
    const activeIndex = getStageIndex(order.status);

    return (
        <section className="tracking-section">
            <div className="tracking-heading">
                <h3>Delivery progress</h3>
                <p>{`Status: ${order.status || "Placed"}`}</p>
            </div>
            <div className="tracking-timeline">
                {stages.map((stage, index) => (
                    <div className={"tracking-step" + (index <= activeIndex ? " completed" : "")} key={stage}>
                        <div className="step-circle">{index <= activeIndex ? "✓" : String(index + 1)}</div>
                        <p className="step-label">{stage}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function OrderCard({ order, onAdvance }) {
    const delivered = getStageIndex(order.status) === stages.length - 1;

    return (
        <article className="order-card">
            <div className="order-header">
                <div className="order-info">
                    <p className="order-label">Order ID</p>
                    <p className="order-id">{String(order.id || "VEL-UNKNOWN")}</p>
                    <p className="order-date">{`Placed on ${formatDate(order.date)}`}</p>
                </div>
                <span className="status-badge">{String(order.status || "Placed")}</span>
            </div>

            <OrderProducts items={Array.isArray(order.items) ? order.items : []} />
            <OrderDetails order={order} />
            <Timeline order={order} />

            <div className="order-footer">
                <div className="total-info">
                    <p className="order-total-label">Order total</p>
                    <p className="order-total">{money(getOrderTotal(order))}</p>
                </div>
                <div className="tracking-actions">
                    <button className="primary-button" type="button" disabled={delivered} onClick={() => onAdvance(order)}>
                        {delivered ? "DELIVERED ✓" : "ADVANCE DEMO STATUS →"}
                    </button>
                    <a className="secondary-button" href="index.html">CONTINUE SHOPPING</a>
                </div>
            </div>
        </article>
    );
}
