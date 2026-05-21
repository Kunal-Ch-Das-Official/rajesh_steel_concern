import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import ToastWrapper from "./utils/ui/toast-wrapper/ToastWrapper.tsx";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");

      console.log("✅ Service Worker registered:", registration);

      await navigator.serviceWorker.ready;
      console.log("✅ Service Worker ready");
    } catch (err) {
      console.error("❌ Service Worker registration failed:", err);
    }
  });
}


createRoot(document.getElementById("root")!).render(
  <>
    <ToastWrapper />
    <App />
  </>
);
