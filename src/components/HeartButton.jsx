import { useState } from "react";

export default function HeartButton({ id, name, price, image, saved, onToggle, ...rest }) {
    const [active, setActive] = useState(false);
    const className = ["heart", active && "active", saved && "is-saved"].filter(Boolean).join(" ");

    function handleClick() {
        setActive(value => !value);
        // Hearts carry no category of their own, so saved items default to DRESSES.
        onToggle({ id, name, price: Number(price), image, category: "DRESSES" });
    }

    return (
        <button
            {...rest}
            className={className}
            type="button"
            data-wishlist-button=""
            data-id={id}
            data-name={name}
            data-price={price}
            data-image={image}
            aria-label={`Add ${name} to wishlist`}
            aria-pressed={saved}
            onClick={handleClick}
        >
            {saved ? "♥" : "♡"}
        </button>
    );
}
