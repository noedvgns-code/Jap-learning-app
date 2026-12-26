import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "@fontsource/alegreya-sans/latin-ext-400.css";
import "./app.css";
import "./polices/klee-mots.css";
import { mount } from "svelte";
import App from "./App.svelte";
import { etat } from "./lib/etat.svelte.ts";
import { inventaire } from "./lib/horsligne.svelte.ts";

await etat.ouvre();
mount(App, { target: document.getElementById("app")! });
if (import.meta.env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
inventaire().catch(() => {});
