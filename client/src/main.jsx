import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./index.css";

// Handle unhandled promise rejections to prevent async listener errors
window.addEventListener("unhandledrejection", (event) => {
  if (event.reason?.message?.includes("async response")) {
    event.preventDefault();
  } else {
    console.warn("Unhandled promise rejection:", event.reason);
  }
});

// Handle general errors
window.addEventListener("error", (event) => {
  if (event.message?.includes("message channel closed")) {
    event.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);