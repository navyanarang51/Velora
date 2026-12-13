import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

// The page is rendered straight into <body>, so the existing CSS applies unchanged.
export function mount(element) {
    const root = createRoot(document.body);
    flushSync(() => root.render(element));
}
