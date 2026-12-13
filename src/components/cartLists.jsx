import { formatPrice, recommendationProducts } from "../data/cartData.js";

const FALLBACK_IMAGE = "images/dress.jpg";

function ProductImage({ src, alt }) {
    function useFallbackImage(event) {
        const image = event.currentTarget;
        if (image.getAttribute("src") !== FALLBACK_IMAGE) image.src = FALLBACK_IMAGE;
    }

    return <img src={src} alt={alt} loading="lazy" onError={useFallbackImage} />;
}

function VariantSelect({ options, selected, type, index, onVariant }) {
    if (!options.length) {
        return <span className="variant-missing">{type === "size" ? "Size not specified" : "Colour not specified"}</span>;
    }

    return (
        <label className="variant-control">
            <span>{type === "size" ? "SIZE" : "COLOUR"}</span>
            {" "}
            <select
                data-variant={type}
                data-index={index}
                aria-label={`Choose ${type}`}
                defaultValue={options.includes(selected) ? selected : ""}
                onChange={event => onVariant(index, type, event.target.value)}
            >
                <option value="">{`Choose ${type}`}</option>
                {options.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
        </label>
    );
}

function StockNote({ stock }) {
    if (stock === null) return null;
    if (stock > 3) return <p className="stock-note">Availability shown from product data</p>;

    return (
        <p className={`stock-note ${stock === 0 ? "stock-out" : ""}`}>
            {stock === 0 ? "Currently out of stock" : `Only ${stock} left · demo inventory`}
        </p>
    );
}

export function CartItems({ cart, onQuantity, onVariant, onSave, onWishlist, onRemove }) {
    if (!cart.length) {
        return (
            <div className="empty">
                <span className="empty-mark" aria-hidden="true">V.</span>
                <p className="eyebrow">A LITTLE ROOM FOR SOMETHING NEW</p>
                <h2>
                    {"Your bag is "}
                    <em>waiting.</em>
                </h2>
                <p>Looks like you haven't found your next favourite piece yet.</p>
                <a href="index.html#shop" className="shop-btn">
                    {"EXPLORE THE COLLECTION "}
                    <span aria-hidden="true">↗</span>
                </a>
            </div>
        );
    }

    return cart.map((item, index) => (
        <article className="cart-item" key={index}>
            <a className="cart-image" href="index.html#shop" aria-label="Continue shopping">
                <ProductImage src={item.image} alt={item.name} />
            </a>
            <div className="item-info">
                <div className="item-details">
                    <span className="item-category">{item.category}</span>
                    <h2 className="item-name">{item.name}</h2>
                    <p className="item-price">{formatPrice(item.price)}</p>
                    <StockNote stock={item.stock} />
                    <div className="variant-grid">
                        <VariantSelect options={item.sizes} selected={item.size} type="size" index={index} onVariant={onVariant} />
                        {" "}
                        <VariantSelect options={item.colors} selected={item.color} type="color" index={index} onVariant={onVariant} />
                    </div>
                </div>
                <div className="item-actions">
                    <div className="qty" aria-label={`Quantity controls for ${item.name}`}>
                        <button type="button" data-quantity="-1" data-index={index} aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => onQuantity(index, -1)}>−</button>
                        {" "}
                        <span aria-live="polite">{item.quantity}</span>
                        {" "}
                        <button type="button" data-quantity="1" data-index={index} aria-label="Increase quantity" disabled={item.stock !== null && item.quantity >= item.stock} onClick={() => onQuantity(index, 1)}>+</button>
                    </div>
                    {" "}
                    <button type="button" className="text-action" data-save-index={index} onClick={() => onSave(index)}>SAVE FOR LATER</button>
                    {" "}
                    <button type="button" className="text-action" data-wishlist-index={index} onClick={() => onWishlist(index)}>MOVE TO WISHLIST</button>
                    {" "}
                    <button type="button" className="text-action remove" data-remove-index={index} onClick={() => onRemove(index)}>REMOVE</button>
                </div>
            </div>
            <div className="item-total">
                <span className="item-total-label">ITEM TOTAL</span>
                {" "}
                <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
        </article>
    ));
}

export function SavedItems({ items, onRestore, onDelete }) {
    return items.map((item, index) => (
        <article className="saved-item" key={index}>
            <ProductImage src={item.image} alt={item.name} />
            <div className="saved-info">
                <span className="item-category">{item.category}</span>
                <h3>{item.name}</h3>
                <p>{formatPrice(item.price)}</p>
                <div className="saved-actions">
                    <button type="button" className="text-action" data-restore-saved={index} onClick={() => onRestore(index)}>MOVE TO BAG</button>
                    {" "}
                    <button type="button" className="text-action remove" data-delete-saved={index} onClick={() => onDelete(index)}>REMOVE</button>
                </div>
            </div>
        </article>
    ));
}

export function Recommendations({ cart, onAdd }) {
    const inCart = new Set(cart.map(item => item.id));
    const choices = recommendationProducts.filter(product => !inCart.has(product.id)).slice(0, 4);

    return choices.map(product => (
        <article className="recommendation-card" key={product.id}>
            <div className="recommendation-image">
                <ProductImage src={product.image} alt={product.name} />
                {" "}
                <span className="recommendation-tag">THE VELORA EDIT</span>
            </div>
            <div className="recommendation-info">
                <span className="item-category">{product.category}</span>
                <h3>{product.name}</h3>
                <p>{formatPrice(product.price)}</p>
                <button type="button" className="recommendation-add" data-add-recommendation={product.id} onClick={() => onAdd(product.id)}>
                    {"ADD TO BAG "}
                    <span aria-hidden="true">+</span>
                </button>
            </div>
        </article>
    ));
}
