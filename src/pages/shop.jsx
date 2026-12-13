import { useState } from "react";
import { mount } from "../shared/mount.js";
import { useSite } from "../shared/site.js";
import { useWishlist } from "../shared/wishlist.js";
import HeartButton from "../components/HeartButton.jsx";
import WishlistToast from "../components/WishlistToast.jsx";
import { categories } from "../data/shopData.js";

function ProductCard({ product, visible, saved, onToggleWishlist, onAdd }) {
    const image = `images/${product.image}`;

    return (
        <article
            className="product-card"
            data-name={product.name.toLowerCase()}
            data-category={product.category.toLowerCase()}
            data-category-id={product.categoryId}
            style={visible ? undefined : { display: "none" }}
        >
            <div className="product-image">
                <img src={image} alt={product.name} loading="lazy" />
                {" "}
                <HeartButton
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={image}
                    saved={saved}
                    onToggle={onToggleWishlist}
                    title="Add to wishlist"
                />
            </div>

            <div className="product-info">
                <p className="product-category">{product.category}</p>
                <h3>{product.name}</h3>

                <div className="product-bottom">
                    <span className="product-price">{`₹${product.price}`}</span>
                    {" "}
                    <button
                        type="button"
                        className="add"
                        data-product={product.name}
                        data-price={product.price}
                        data-category={product.category}
                        data-image={image}
                        onClick={() => onAdd({ name: product.name, price: product.price, category: product.category, image })}
                    >
                        Add to Bag +
                    </button>
                </div>
            </div>
        </article>
    );
}

function ShopPage() {
    const { addToBag } = useSite();
    const wishlist = useWishlist();
    const [search, setSearch] = useState("");

    const searchText = search.trim().toLowerCase();
    const matches = product =>
        product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText);
    const visibleCount = categories.flatMap(category => category.products).filter(matches).length;

    return (
        <>
            <header className="header">
                <a href="index.html" className="logo">VELORA</a>

                <nav className="navbar">
                    <a href="index.html">Home</a>
                    {" "}
                    <a href="shop.html" className="active">Shop All</a>
                    {" "}
                    <a href="wishlist.html">Wishlist ♡</a>
                    {" "}
                    <a href="cart.html">Bag 🛍</a>
                </nav>
            </header>

            <main>
                <section className="shop-heading">
                    <p className="eyebrow">FIND YOUR STYLE</p>
                    <h1>Shop All</h1>
                    <p>Discover your next favourite look.</p>
                </section>

                <section className="shop-controls">
                    <input
                        type="text"
                        id="shopSearch"
                        placeholder="Search products or categories..."
                        aria-label="Search products"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <p id="resultCount">{`${visibleCount}${visibleCount === 1 ? " product" : " products"}`}</p>
                </section>

                <section id="categorySections">
                    {categories.map(category => (
                        <section
                            key={category.id}
                            className="category-section"
                            id={category.id}
                            style={category.products.some(matches) ? undefined : { display: "none" }}
                        >
                            <div className="category-heading">
                                <div>
                                    <p className="category-label">EXPLORE THE COLLECTION</p>
                                    <h2>{category.name}</h2>
                                </div>
                                <span className="category-count">{`${category.products.length} styles`}</span>
                            </div>
                            <div className="products-grid">
                                {category.products.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        visible={matches(product)}
                                        saved={wishlist.isSaved(product.id)}
                                        onToggleWishlist={wishlist.toggle}
                                        onAdd={addToBag}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </section>

                <p id="noResults" className="no-results" hidden={visibleCount !== 0}>
                    No products found. Try another search.
                </p>
            </main>

            <footer className="footer">
                <p>© 2026 VELORA. Find your style.</p>
            </footer>

            <WishlistToast toast={wishlist.toast} />
        </>
    );
}

mount(<ShopPage />);
