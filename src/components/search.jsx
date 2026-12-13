// Product search on the home page (previously search.js).
import { createRef, useEffect, useRef, useState } from "react";

export function useSearch(products) {
    const [active, setActive] = useState(false);
    const [query, setQuery] = useState("");
    const [highlighted, setHighlighted] = useState([]);
    const inputRef = useRef(null);
    const [cardRefs] = useState(() => products.map(() => createRef()));

    const term = query.trim().toLowerCase();
    const matches = products
        .map((product, index) => ({ product, index }))
        .filter(({ product }) => `${product.name} ${product.category}`.toLowerCase().includes(term));

    function open(event) {
        if (event) event.preventDefault();

        setActive(true);
        document.body.style.overflow = "hidden";
        setQuery("");
        setTimeout(() => inputRef.current.focus(), 100);
    }

    function close() {
        setActive(false);
        document.body.style.overflow = "";
    }

    function choose(index) {
        close();
        cardRefs[index].current.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlighted(list => [...list.filter(item => item !== index), index]);
        setTimeout(() => setHighlighted(list => list.filter(item => item !== index)), 1800);
    }

    useEffect(() => {
        const onKeyDown = event => {
            if (event.key === "Escape") close();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    return { active, query, setQuery, term, matches, highlighted, inputRef, cardRefs, open, close, choose };
}

export function SearchOverlay({ search }) {
    const { active, query, setQuery, term, matches, inputRef, close, choose } = search;

    return (
        <div
            id="search-overlay"
            className={active ? "active" : ""}
            onClick={event => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div className="search-panel">
                <div className="search-topline">
                    <span>VELORA / SEARCH</span>
                    <span>THE AW26 EDIT</span>
                </div>

                <div className="search-header">
                    <div>
                        <p className="search-eyebrow">A GOOD PLACE TO START</p>
                        <h2>
                            {"Find your "}
                            <em>thing.</em>
                        </h2>
                    </div>
                    <button type="button" id="close-search" aria-label="Close search" onClick={close}>✕</button>
                </div>

                <div className="search-input-wrap">
                    <span className="search-icon">⌕</span>
                    {" "}
                    <input
                        type="search"
                        id="product-search"
                        placeholder="Try dresses, denim, everyday..."
                        autoComplete="off"
                        aria-label="Search products"
                        ref={inputRef}
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                    />
                    {" "}
                    <span className="search-shortcut">ESC TO CLOSE</span>
                </div>

                <div className="search-results-heading">
                    <span id="search-results-label">{term ? "SEARCH RESULTS" : "THE CURRENT FAVOURITES"}</span>
                    {" "}
                    <span id="search-result-count">{`${matches.length}${matches.length === 1 ? " PIECE" : " PIECES"}`}</span>
                </div>

                <div id="search-results" className="search-results" style={{ display: matches.length ? "grid" : "none" }}>
                    {matches.map(({ product, index }) => (
                        <button
                            key={product.id}
                            type="button"
                            className="search-result-card"
                            data-product-index={index}
                            onClick={() => choose(index)}
                        >
                            <span className="search-result-image">
                                <img src={product.image} alt={product.name} loading="lazy" />
                            </span>
                            {" "}
                            <span className="search-result-info">
                                {/* The trailing spaces sit inside each span so they take that span's font. */}
                                <span className="search-result-category">{`${product.category} `}</span>
                                <span className="search-result-name">{`${product.name} `}</span>
                                <span className="search-result-price">{product.label}</span>
                            </span>
                            {" "}
                            <span className="search-result-arrow">↗</span>
                        </button>
                    ))}
                </div>

                <p id="no-results" className="no-results" hidden={matches.length !== 0}>
                    No pieces found. Try another search.
                </p>

                <div className="search-footer">
                    <span>GOOD STYLE. NO OVERTHINKING.</span>
                    <span>VELORA © 2026</span>
                </div>
            </div>
        </div>
    );
}
