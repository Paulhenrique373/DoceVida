import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Ao trocar de página, volta ao topo; se a URL tiver âncora (#caixas), rola até a seção.
// As páginas são carregadas sob demanda, então tentamos por alguns instantes até o alvo existir.
export default function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (!hash) {
            window.scrollTo(0, 0);
            return undefined;
        }
        const id = decodeURIComponent(hash.slice(1));
        let tries = 0;
        const timer = setInterval(() => {
            const el = document.getElementById(id);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                clearInterval(timer);
            } else if (++tries > 20) {
                clearInterval(timer);
            }
        }, 80);
        return () => clearInterval(timer);
    }, [pathname, hash]);

    return null;
}
