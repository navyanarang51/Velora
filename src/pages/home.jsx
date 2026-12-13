import { useEffect, useState } from "react";
import { mount } from "../shared/mount.js";
import { useSite } from "../shared/site.js";
import { useWishlist } from "../shared/wishlist.js";
import { SearchOverlay, useSearch } from "../components/search.jsx";
import HomeProductCard, { HOME_PRODUCTS } from "../components/HomeProductCard.jsx";
import WishlistToast from "../components/WishlistToast.jsx";

function useLoader() {
    const [progress, setProgress] = useState(0);
    const [loaderHidden, setLoaderHidden] = useState(false);

    useEffect(() => {
        let value = 0;
        const timer = setInterval(() => {
            value += 1;
            setProgress(value);
            if (value >= 100) clearInterval(timer);
        }, 30);

        const onLoad = () => setTimeout(() => setLoaderHidden(true), 3000);
        window.addEventListener("load", onLoad);

        return () => {
            clearInterval(timer);
            window.removeEventListener("load", onLoad);
        };
    }, []);

    return { progress, loaderHidden };
}

function useScrollState() {
    const [state, setState] = useState({ scrolled: false, showTop: false });

    useEffect(() => {
        const onScroll = () => setState({ scrolled: window.scrollY > 60, showTop: window.scrollY > 500 });
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return state;
}

function useMobileMenu() {
    const [open, setOpen] = useState(false);
    const [label, setLabel] = useState("Open navigation menu");

    function toggle() {
        setOpen(!open);
        setLabel(!open ? "Close navigation menu" : "Open navigation menu");
    }

    // Following a menu link closes the menu; the button label is left as it was.
    const close = () => setOpen(false);

    return { open, label, toggle, close };
}

function useNewsletter() {
    const [message, setMessage] = useState("");

    function submit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const value = form.querySelector("#email").value.trim();

        if (!value || !value.includes("@")) {
            setMessage("Please enter a valid email address.");
            return;
        }

        setMessage("Welcome to Velora. You're on the list ✦");
        form.reset();
    }

    return { message, submit };
}

function LoginLink({ loggedIn }) {
    return (
        <a href={loggedIn ? "#" : "login.html"} id="login-link">
            {loggedIn ? "Account" : "Login"}
        </a>
    );
}

function SignupLink({ loggedIn, onLogout }) {
    function handleClick(event) {
        if (!loggedIn) return;
        event.preventDefault();
        onLogout();
    }

    return (
        <a href={loggedIn ? "#" : "login.html"} id="signup-link" onClick={handleClick}>
            {loggedIn ? "Logout" : "Sign Up"}
        </a>
    );
}

function smoothScroll(event) {
    const target = document.querySelector(event.currentTarget.getAttribute("href"));

    if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
    }
}

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

// React sets `muted` only as a property; keep the attribute so autoplay is allowed.
const muteByDefault = video => {
    if (video) video.defaultMuted = true;
};

function HomePage() {
    const { bagCount, loggedIn, logout, theme, toggleTheme, toast, addToBag } = useSite();
    const wishlist = useWishlist();
    const search = useSearch(HOME_PRODUCTS);
    const { progress, loaderHidden } = useLoader();
    const { scrolled, showTop } = useScrollState();
    const menu = useMobileMenu();
    const newsletter = useNewsletter();

    return (
        <>
            <div className={loaderHidden ? "loader hidden" : "loader"}>
                <div className="loader-content">
                    <div className="loader-top">
                        <span>VELORA</span>
                        {" "}
                        <span>AW26</span>
                    </div>
                    <div className="loader-logo">
                        velora
                        <span>.</span>
                    </div>
                    <div className="loader-progress">
                        <div className="loader-fill" />
                    </div>
                    <div className="loader-bottom">
                        <span>NEW SEASON</span>
                        {" "}
                        <span id="loader-percent">{`${progress}%`}</span>
                    </div>
                </div>
            </div>
            <div className="announcement">
                <div className="marquee">
                    <span>
                        VELORA · NEW SEASON · EVERYDAY BUT BETTER · FREE SHIPPING OVER ₹5,000 ·
                        {" "}
                    </span>
                    {" "}
                    <span>
                        VELORA · NEW SEASON · EVERYDAY BUT BETTER · FREE SHIPPING OVER ₹5,000 ·
                        {" "}
                    </span>
                </div>
            </div>
            <header id="header" className={scrolled ? "scrolled" : ""}>
                <a href="#new" className="logo" onClick={smoothScroll}>
                    velora
                    <span>.</span>
                </a>
                <nav className="desktop-nav">
                    <a href="#shop" onClick={smoothScroll}>Shop</a>
                    {" "}
                    <a href="quiz.html">Quiz</a>
                    {" "}
                    <a href="#story" onClick={smoothScroll}>About</a>
                    {" "}
                    <a href="#" id="open-search" onClick={search.open}>
                        Search
                        {" "}
                    </a>
                </nav>
                <div className="header-right">
                    <a href="cart.html" className="bag-link">
                        {"Bag "}
                        <span id="bag-count">{bagCount}</span>
                    </a>
                    {" "}
                    <a href="wishlist.html" className="nav-wishlist">♡ Wishlist</a>
                    {" "}
                    <a href="order-history.html" className="orders-link">My Orders</a>
                    {" "}
                    <LoginLink loggedIn={loggedIn} />
                    {" "}
                    <SignupLink loggedIn={loggedIn} onLogout={logout} />
                    {" "}
                    <button className="theme-btn" id="theme-btn" type="button" aria-label="Toggle light and dark mode" onClick={toggleTheme}>{theme === "dark" ? "☀" : "☾"}</button>
                    {" "}
                    <button id="menu-btn" type="button" className={menu.open ? "menu-btn active" : "menu-btn"} onClick={menu.toggle} aria-label={menu.label} aria-expanded={menu.open}>
                        <span />
                        {" "}
                        <span />
                        {" "}
                        <span />
                    </button>
                </div>
            </header>
            <div id="mobile-menu" className={menu.open ? "mobile-menu open" : "mobile-menu"}>
                <a href="#shop" onClick={event => { menu.close(); smoothScroll(event); }}>Shop</a>
                {" "}
                <a href="quiz.html" onClick={menu.close}>Quiz</a>
                {" "}
                <a href="#" id="mobile-open-search" onClick={event => { menu.close(); search.open(event); }}>
                    {"Search "}
                    <span>↗</span>
                </a>
                {" "}
                <a href="#about" onClick={event => { menu.close(); smoothScroll(event); }}>About</a>
                {" "}
                <a href="cart.html" onClick={menu.close}>Bag</a>
            </div>
            <main>
                <section className="hero" id="new">
                    <video className="hero-video" autoPlay muted loop playsInline ref={muteByDefault}>
                        <source src="videos/main.mp4" type="video/mp4" />
                    </video>
                    <div className="hero-shade" />
                    <div className="hero-content">
                        <div className="eyebrow">
                            <span>AW26</span>
                            {" "}
                            <span>NEW SEASON</span>
                        </div>
                        <h1>
                            {"Everyday "}
                            <em>but better.</em>
                        </h1>
                        <p>
                            Clothes you actually want to wear.
                            <br />
                            Now and approximately forever.
                        </p>
                        <a href="#shop" className="primary-btn" onClick={smoothScroll}>
                            {"SHOP NEW IN "}
                            <span>↗</span>
                        </a>
                    </div>
                    <div className="hero-meta">
                        <span>01 / 04</span>
                        {" "}
                        <span>SCROLL ↓</span>
                    </div>
                </section>
                <div className="ticker">
                    <div className="ticker-track">
                        <span>NEW IN</span>
                        <b>✦</b>
                        {" "}
                        <span>SOFT THINGS</span>
                        <b>✦</b>
                        {" "}
                        <span>GOOD FITS</span>
                        <b>✦</b>
                        {" "}
                        <span>VELORA GIRLS</span>
                        <b>✦</b>
                        {" "}
                        <span>NEW IN</span>
                        <b>✦</b>
                        {" "}
                        <span>SOFT THINGS</span>
                        <b>✦</b>
                        {" "}
                        <span>GOOD FITS</span>
                        <b>✦</b>
                        {" "}
                        <span>VELORA GIRLS</span>
                        <b>✦</b>
                    </div>
                </div>
                <section className="intro">
                    <div className="intro-number">01</div>
                    <div className="intro-main">
                        <div className="section-label">A LITTLE ABOUT VELORA</div>
                        <h2>
                            Pretty things,
                            <br />
                            <em>properly made.</em>
                        </h2>
                        <p>
                            Velora is for the outfits you keep reaching for. Easy silhouettes, tiny details and pieces that make getting dressed feel a little more exciting.
                        </p>
                        <a href="#story" className="under-link" onClick={smoothScroll}>
                            {"OUR STORY "}
                            <span>↗</span>
                        </a>
                    </div>
                    <div className="intro-side">
                        <span>EST. 2026</span>
                        {" "}
                        <span>MADE FOR EVERYDAY</span>
                    </div>
                </section>
                <section className="categories" id="edit">
                    <div className="section-top">
                        <div>
                            <div className="section-label">02 · EXPLORE</div>
                            <h2>
                                {"Find your "}
                                <em>thing.</em>
                            </h2>
                        </div>
                        <p>
                            Three moods.
                            <br />
                            One wardrobe.
                        </p>
                    </div>
                    <div className="category-grid">
                        <a href="#shop" className="category-card card-large" onClick={smoothScroll}>
                            <div className="category-image">
                                <img src="images/dress.jpg" alt="Velora dresses" />
                            </div>
                            <div className="category-info">
                                <span>01</span>
                                <h3>Dresses</h3>
                                <small>THE FEMININE EDIT ↗</small>
                            </div>
                        </a>
                        {" "}
                        <a href="#shop" className="category-card" onClick={smoothScroll}>
                            <div className="category-image">
                                <img src="images/skirt.jpg" alt="Velora skirts" />
                            </div>
                            <div className="category-info">
                                <span>02</span>
                                <h3>Soft Girl</h3>
                                <small>EVERYDAY PIECES ↗</small>
                            </div>
                        </a>
                        {" "}
                        <a href="#shop" className="category-card" onClick={smoothScroll}>
                            <div className="category-image">
                                <img src="images/jeans.jpg" alt="Velora denim" />
                            </div>
                            <div className="category-info">
                                <span>03</span>
                                <h3>Denim</h3>
                                <small>OFF-DUTY ESSENTIALS ↗</small>
                            </div>
                        </a>
                    </div>
                </section>
                <section className="statement">
                    <div className="statement-small">VELORA / 2026</div>
                    <h2>
                        Not overdressed.
                        <br />
                        {"Just "}
                        <em>well dressed.</em>
                    </h2>
                    <div className="statement-dot">✦</div>
                </section>
                <section className="products-section" id="shop">
                    <div className="section-top">
                        <div>
                            <div className="section-label">03 · THE EDIT</div>
                            <h2>
                                {"Currently "}
                                <em>obsessed.</em>
                            </h2>
                        </div>
                        <a href="shop.html" className="under-link">VIEW ALL ↗</a>
                    </div>
                    <div className="products">
                    {HOME_PRODUCTS.map((product, index) => (
                        <HomeProductCard
                            key={product.id}
                            product={product}
                            highlighted={search.highlighted.includes(index)}
                            cardRef={search.cardRefs[index]}
                            saved={wishlist.isSaved(product.id)}
                            onToggleWishlist={wishlist.toggle}
                            onAdd={addToBag}
                        />
                    ))}
                </div>
                </section>
                <section className="campaign">
                    <img src="images/campaign.jpg" alt="Velora campaign" />
                    <div className="campaign-overlay" />
                    <div className="campaign-content">
                        <div className="section-label">VELORA · CAMPAIGN 2026</div>
                        <h2>
                            A little
                            <br />
                            <em>extra.</em>
                        </h2>
                        <p>Because ordinary days deserve good outfits too.</p>
                        <a href="#shop" className="light-btn" onClick={smoothScroll}>SHOP THE CAMPAIGN ↗</a>
                    </div>
                </section>
                <section className="story" id="story">
                    <div className="story-image">
                        <img src="images/story.jpg" alt="Velora story" />
                        <div className="image-note">
                            <span>VELORA GIRL</span>
                            {" "}
                            <span>✦</span>
                        </div>
                    </div>
                    <div className="story-content">
                        <div className="section-label">04 · OUR STORY</div>
                        <h2>
                            Dress like
                            <br />
                            {"you "}
                            <em>mean it.</em>
                        </h2>
                        <p>
                            Velora started with a simple idea: fashion doesn't have to be complicated to be memorable.
                        </p>
                        <p>
                            We make pieces that mix easily, photograph beautifully and somehow become your favourite thing in the wardrobe.
                        </p>
                        <a href="#story" className="under-link" onClick={smoothScroll}>
                            {"MORE ABOUT VELORA "}
                            <span>↗</span>
                        </a>
                    </div>
                </section>
                <section className="newsletter">
                    <div className="newsletter-title">
                        <div className="section-label">STAY A WHILE</div>
                        <h2>
                            Come for the clothes.
                            <br />
                            {"Stay for the "}
                            <em>vibe.</em>
                        </h2>
                    </div>
                    <div className="newsletter-form">
                        <p>New drops, styling edits and occasional reasons to treat yourself.</p>
                        <form id="newsletter-form" onSubmit={newsletter.submit}>
                            <div className="input-wrap">
                                <input type="email" id="email" placeholder="Your email address" required />
                                {" "}
                                <button type="submit">JOIN ↗</button>
                            </div>
                            <small id="newsletter-message">{newsletter.message}</small>
                        </form>
                    </div>
                </section>
            </main>
            <footer>
                <div className="footer-main">
                    <div className="footer-brand">
                        <div className="footer-logo">
                            velora
                            <span>.</span>
                        </div>
                        <p>
                            Clothes you actually want to wear.
                            <br />
                            Now and approximately forever.
                        </p>
                    </div>
                    <div className="footer-column">
                        <h4>EXPLORE</h4>
                        <a href="#new" onClick={smoothScroll}>New In</a>
                        {" "}
                        <a href="#shop" onClick={smoothScroll}>Shop</a>
                        {" "}
                        <a href="#edit" onClick={smoothScroll}>The Edit</a>
                        {" "}
                        <a href="#story" onClick={smoothScroll}>About</a>
                        {" "}
                        <a href="quiz.html">Style Quiz</a>
                    </div>
                    <div className="footer-column">
                        <h4>YOUR ACCOUNT</h4>
                        <a href="cart.html">My Bag</a>
                        {" "}
                        <a href="wishlist.html">Wishlist</a>
                        {" "}
                        <a href="order-history.html">My Orders</a>
                        {" "}
                        <a href="login.html">Login / Sign Up</a>
                    </div>
                    <div className="footer-column">
                        <h4>HELP</h4>
                        <a href="#">Shipping</a>
                        {" "}
                        <a href="#">Returns</a>
                        {" "}
                        <a href="#">Size Guide</a>
                        {" "}
                        <a href="mailto:hello@velora.example">Contact</a>
                    </div>
                    <div className="footer-column">
                        <h4>SOCIAL</h4>
                        <a href="#">Instagram ↗</a>
                        {" "}
                        <a href="#">Pinterest ↗</a>
                        {" "}
                        <a href="#">TikTok ↗</a>
                    </div>
                </div>
                <div className="footer-marquee">
                    <div>VELORA · VELORA · VELORA · VELORA · VELORA · VELORA ·</div>
                </div>
                <div className="footer-bottom">
                    <span>© 2026 VELORA</span>
                    {" "}
                    <span>ALL RIGHTS RESERVED</span>
                    {" "}
                    <span>MADE FOR YOUR EVERYDAY</span>
                </div>
            </footer>
            <div className={toast.show ? "toast show" : "toast"} id="toast">{toast.message}</div>
            <button id="top-btn" type="button" aria-label="Back to top" className={showTop ? "top-btn show" : "top-btn"} onClick={scrollToTop}>↑</button>
            <SearchOverlay search={search} />
            <WishlistToast toast={wishlist.toast} />
            {" "}
            {" "}
        </>
    );
}

mount(<HomePage />);
