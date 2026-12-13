import { formatPrice, getPrice, getQuantity } from "../data/checkoutData.js";

export default function SummaryLines({ cart }) {
    if (cart.length === 0) {
        return (
            <>
                <p className="checkout-empty">Your bag is empty.</p>
                <a href="index.html">Continue shopping</a>
            </>
        );
    }

    return cart.map((item, index) => {
        const quantity = getQuantity(item);
        const price = getPrice(item);
        let description = `${formatPrice(price)} × ${quantity}`;
        if (item.size) description += ` · Size: ${item.size}`;
        if (item.color) description += ` · Colour: ${item.color}`;

        return (
            <div className="checkout-item" key={index}>
                <img
                    className="checkout-item-image"
                    src={item.image || item.img || undefined}
                    alt={item.name || item.title || "Product"}
                />
                <div className="checkout-item-details">
                    <p className="checkout-item-name">{item.name || item.title || "VELORA Product"}</p>
                    <p className="checkout-item-description">{description}</p>
                </div>
                <strong className="checkout-item-total">{formatPrice(price * quantity)}</strong>
            </div>
        );
    });
}
