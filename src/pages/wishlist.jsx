import { mount } from "../shared/mount.js";
import { useWishlist } from "../shared/wishlist.js";
import { addProductToBag } from "../shared/site.js";
import WishlistToast from "../components/WishlistToast.jsx";

console.log("VELORA WISHLIST JS LOADED");

function WishlistItems({ items, onRemove, onAdd }) {
    if (items.length === 0) {
        return (
            <div className="empty-wishlist">
                <div className="empty-heart">♡</div>
                <h2>Your wishlist is waiting.</h2>
                <p>Save your favourite pieces and find them here.</p>
                <a href="index.html#shop">EXPLORE COLLECTION</a>
            </div>
        );
    }

    return items.map((item, index) => (
        <article className="wishlist-card" key={`${item.id}-${index}`}>
            <img src={String(item.image ?? "") || undefined} alt={String(item.name ?? "")} />

            <div className="wishlist-info">
                <h3>{String(item.name ?? "")}</h3>

                <p className="wishlist-price">
                    {`₹${Number(item.price).toLocaleString("en-IN")}`}
                </p>

                <div className="wishlist-actions">
                    <button
                        type="button"
                        className="add wishlist-add-btn"
                        data-product={String(item.name ?? "")}
                        data-price={Number(item.price)}
                        data-category={String(item.category || "DRESSES")}
                        data-image={String(item.image ?? "")}
                        onClick={() => onAdd({
                            name: String(item.name ?? ""),
                            price: Number(item.price),
                            category: String(item.category || "DRESSES"),
                            image: String(item.image ?? "")
                        })}
                    >
                        {"ADD TO BAG "}
                        <span>+</span>
                    </button>
                    {" "}
                    <button
                        type="button"
                        className="remove-btn"
                        data-remove-id={String(item.id ?? "")}
                        onClick={() => onRemove(String(item.id ?? ""))}
                    >
                        REMOVE
                    </button>
                </div>
            </div>
        </article>
    ));
}

function WishlistPage() {
    const wishlist = useWishlist();

    function addToBag(product) {
        const loggedIn = localStorage.getItem("veloraLoggedIn") === "true";
        addProductToBag(product, loggedIn, wishlist.showToast);
    }

    return (
        <>
            <nav className="wishlist-nav">
                <a href="index.html" className="logo">VELORA</a>
                {" "}
                <a href="index.html#shop" className="back-link">
                    {" "}
                    ← Continue Shopping
                    {" "}
                </a>
            </nav>
            <main className="wishlist-container">
                <p className="eyebrow">YOUR PERSONAL EDIT</p>
                <h1>
                    Saved Pieces
                    <span>.</span>
                </h1>
                <p className="subtitle">
                    The pieces you love, all in one place.
                </p>
                <div id="wishlist-grid" className="wishlist-grid">
                    <WishlistItems items={wishlist.items} onRemove={wishlist.remove} onAdd={addToBag} />
                </div>
            </main>
            <footer className="wishlist-footer">
                VELORA · More than Fashion — it’s your style.
            </footer>
            <WishlistToast toast={wishlist.toast} />
        </>
    );
}

mount(<WishlistPage />);
