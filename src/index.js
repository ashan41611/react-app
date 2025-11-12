import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { HashRouter } from "react-router-dom";
import { PrimeReactProvider } from "primereact/api"; 
import "primereact/resources/primereact.css";
import { AuthProvider } from "app/services/auth";
import ScrollToTop from "./ScrollToTop";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <PrimeReactProvider value={{ ripple: true }}>
    <HashRouter>
      <ScrollToTop>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ScrollToTop>
    </HashRouter>
  </PrimeReactProvider>
);
