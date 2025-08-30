import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import BootstrapAuth from "./BootstrapAuth";
import "./index.css";
import { ThemeProvider } from "./theme/ThemeProvider";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
    <BrowserRouter>
    
      {/* Consume Firebase redirect result exactly once on app boot */}
      <BootstrapAuth />
      <App />
    </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
