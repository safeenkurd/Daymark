import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "./styles/global.css";
import { useStore } from "./store/useStore";
import { App } from "./App";

if (useStore.getState().status === "loading") void useStore.getState().load();
createRoot(document.getElementById("root")!).render(<App />);
