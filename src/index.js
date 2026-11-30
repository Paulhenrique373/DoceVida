import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";

// Link de teste: abrir docevida.onrender.com/?novo=1 apaga tudo o que este aparelho guardou
// (progresso do jogo, cupom, carrinho e pedidos) e começa como um visitante novo.
try {
  const url = new URL(window.location.href);
  if (url.searchParams.has("novo")) {
    ["docevida-doces-match-v1", "docevida:reward", "docevida_cart_v1", "docevida_checkout_v1", "docevida_my_orders_v1"].forEach((k) => {
      window.localStorage.removeItem(k);
      window.sessionStorage.removeItem(k);
    });
    url.searchParams.delete("novo");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
} catch {
  /* armazenamento indisponível: segue normal */
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
