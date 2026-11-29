import { useEffect } from "react";

const DEFAULT_IMAGE = "/og-image.png";

function upsertMeta(selector, attrs) {
    let el = document.head.querySelector(selector);
    if (!el) {
        el = document.createElement("meta");
        document.head.appendChild(el);
    }
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
}

function upsertLink(rel, href) {
    let el = document.head.querySelector(`link[rel="${rel}"]`);
    if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
    }
    el.setAttribute("href", href);
}

/**
 * Atualiza título, descrição, canônica e cartões sociais da página atual.
 * `path` é opcional: sem ele, usa o caminho atual do navegador.
 */
export default function usePageMeta({ title, description, path, image, noindex = false } = {}) {
    useEffect(() => {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        const url = origin ? `${origin}${path || window.location.pathname}` : "";
        const img = `${origin}${image || DEFAULT_IMAGE}`;

        if (title) {
            document.title = title;
            upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
            upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
        }
        if (description) {
            upsertMeta('meta[name="description"]', { name: "description", content: description });
            upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
            upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
        }
        if (url) {
            upsertLink("canonical", url);
            upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
        }
        if (img) {
            upsertMeta('meta[property="og:image"]', { property: "og:image", content: img });
            upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: img });
        }
        upsertMeta('meta[name="robots"]', { name: "robots", content: noindex ? "noindex, nofollow" : "index, follow" });
    }, [title, description, path, image, noindex]);
}
