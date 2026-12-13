import HeartButton from "./HeartButton.jsx";

export const HOME_PRODUCTS = [
    { id: "cloud-dress", name: "Cloud Dress", price: 1499, label: "₹1,499", category: "DRESSES", image: "images/dress.jpg", tag: "NEW", tagClass: "product-tag" },
    { id: "lace-mini", name: "Lace Mini", price: 899, label: "₹899", category: "SKIRTS", image: "images/skirt.jpg", tag: "EVERYDAY", tagClass: "product-tag brown" },
    { id: "low-rise-denim", name: "Low Rise Denim", price: 1299, label: "₹1,299", category: "DENIM", image: "images/jeans.jpg", tag: "BESTSELLER", tagClass: "product-tag sage" },
    { id: "chocolate-heels", name: "Chocolate Heels", price: 1599, label: "₹1,599", category: "FOOTWEAR", image: "images/heels.jpg", tag: "LIMITED", tagClass: "product-tag" }
];

export default function HomeProductCard({ product, highlighted, cardRef, saved, onToggleWishlist, onAdd }) {
    return (
        <article className={highlighted ? "product search-highlight" : "product"} ref={cardRef}>
            <div className="product-image">
                <span className={product.tagClass}>{product.tag}</span>
                {" "}
                <HeartButton
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={product.image}
                    saved={saved}
                    onToggle={onToggleWishlist}
                />
                {" "}
                <img src={product.image} alt={product.name} />
                {" "}
                <button
                    className="add"
                    type="button"
                    data-product={product.name}
                    data-price={product.price}
                    data-category={product.category}
                    data-image={product.image}
                    onClick={() => onAdd(product)}
                >
                    {"ADD TO BAG "}
                    <span>+</span>
                </button>
            </div>

            <div className="product-info">
                <div>
                    <small>{product.category}</small>
                    <h3>{product.name}</h3>
                </div>
                <strong>{product.label}</strong>
            </div>
        </article>
    );
}
