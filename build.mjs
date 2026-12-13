// Turns the React source in src/ into the plain scripts the HTML pages load (dist/).
import * as esbuild from "esbuild";

const options = {
    entryPoints: ["home", "shop", "cart", "checkout", "login", "orders", "quiz", "wishlist"]
        .map(page => `src/pages/${page}.jsx`),
    outdir: "dist",
    bundle: true,
    minify: true,
    format: "iife",
    jsx: "automatic",
    charset: "utf8",
    define: { "process.env.NODE_ENV": '"production"' }
};

if (process.argv.includes("--watch")) {
    const context = await esbuild.context(options);
    await context.watch();
    console.log("Watching src/ for changes...");
} else {
    await esbuild.build(options);
    console.log("Built dist/");
}
