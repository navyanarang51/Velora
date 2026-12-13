import { useState } from "react";

export function OptionCard({ option, selected, onSelect }) {
    return (
        <button
            type="button"
            className={selected ? "option-card selected" : "option-card"}
            aria-pressed={selected ? "true" : "false"}
            onClick={onSelect}
        >
            <span className="option-icon">{option.icon}</span>
            <span className="option-copy">
                <span className="option-title">{option.title}</span>
                <span className="option-description">{option.desc}</span>
            </span>
        </button>
    );
}

export function RecommendedProduct({ product }) {
    const [failed, setFailed] = useState(false);

    return (
        <article className="product-card">
            <div className="product-image-wrap">
                {failed
                    ? <div className="product-image-placeholder">V.</div>
                    : <img src={product.image} alt={product.name} loading="lazy" onError={() => setFailed(true)} />}
            </div>
            <span className="product-tag">{product.category}</span>
            <h3>{product.name}</h3>
            <p className="product-price">{`₹${product.price.toLocaleString("en-IN")}`}</p>
            <a className="product-link" href="index.html#shop">Explore piece ↗</a>
        </article>
    );
}
