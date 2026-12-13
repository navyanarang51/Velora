export default function WishlistToast({ toast }) {
    if (!toast) return null;

    return (
        <div
            id="wishlist-toast"
            className={toast.show ? "wishlist-toast show" : "wishlist-toast"}
            role="status"
            aria-live="polite"
        >
            {toast.message}
        </div>
    );
}
