import { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "same-runtime";
import App from "./App.tsx";
import "./index.css";

const Panel = lazy(() =>
   import("./Panel.tsx").then((m) => ({ default: m.Panel })),
);

const esPanel = () => /^#\/?panel\/?$/i.test(window.location.hash);

function Raiz() {
   const [vistaPanel, setVistaPanel] = useState(esPanel);

   useEffect(() => {
      const alCambiarHash = () => setVistaPanel(esPanel());
      window.addEventListener("hashchange", alCambiarHash);
      return () => window.removeEventListener("hashchange", alCambiarHash);
   }, []);

   return (
      <HashRouter>
         <Suspense fallback={null}>{vistaPanel ? <Panel /> : <App />}</Suspense>
      </HashRouter>
   );
}

const rootElement = document.getElementById("root");
if (!rootElement) {
   throw new Error("Failed to find root element");
}

createRoot(rootElement).render(<Raiz />);
