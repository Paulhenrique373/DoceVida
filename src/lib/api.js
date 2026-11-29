// Cliente HTTP da API da DoceVida: timeout, cancelamento e erros normalizados.
const BASE = process.env.REACT_APP_API_URL || "";
const DEFAULT_TIMEOUT = 15000;

export class ApiError extends Error {
    constructor(message, { status = 0, code = "unknown", fields, network = false, timeout = false, aborted = false } = {}) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
        this.network = network; // sem resposta do servidor (offline, DNS, CORS...)
        this.timeout = timeout; // o servidor pode ter processado: o resultado é INCERTO
        this.aborted = aborted;
    }
    // true quando não sabemos se o servidor registrou a operação (timeout/queda após envio)
    get uncertain() {
        return this.timeout || this.network;
    }
}

// Modo demonstração (build com REACT_APP_DEMO=1): não existe servidor, então o pedido é só simulado.
export const IS_DEMO = process.env.REACT_APP_DEMO === "1";

export async function request(path, { method = "GET", body, headers = {}, signal, timeoutMs = DEFAULT_TIMEOUT, csrf } = {}) {
    if (IS_DEMO && method === "POST" && path === "/api/game/reward") {
        const tail = Array.from({ length: 4 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
        const plush = body?.choice === "plush";
        return { reward: { code: `${plush ? "PELUCIA" : "DOCE10"}-${tail}`, kind: body?.choice, percent: plush ? null : 10, expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), used: false, expired: false }, alreadyClaimed: false };
    }
    if (IS_DEMO && method === "POST" && path === "/api/orders") {
        const { findProduct } = await import("@/data/products");
        const lines = (body?.items || []).map((i) => {
            const p = findProduct(i.productId);
            const cents = p?.price != null ? Math.round(p.price * 100) : null;
            return { productId: i.productId, name: p?.name || "Item", quantity: i.quantity, lineTotalCents: cents != null ? cents * i.quantity : null };
        });
        const known = lines.every((l) => l.lineTotalCents != null);
        const sub = known ? lines.reduce((s, l) => s + l.lineTotalCents, 0) : null;
        return { order: { code: `DV-${Math.floor(1000 + Math.random() * 9000)}`, status: "received", fulfillment: body?.fulfillment, items: lines, subtotalCents: sub, discountCents: sub != null && /^DOCE10-/.test(body?.couponCode || "") ? Math.round(sub * 0.1) : null, couponCode: body?.couponCode || null, deliveryFeeCents: null, totalCents: null, pricePending: true }, trackingToken: Array.from({ length: 12 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("") };
    }
    const ctrl = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        ctrl.abort();
    }, timeoutMs);
    const onAbort = () => ctrl.abort();
    if (signal) {
        if (signal.aborted) ctrl.abort();
        else signal.addEventListener("abort", onAbort, { once: true });
    }
    try {
        const res = await fetch(`${BASE}${path}`, {
            method,
            credentials: BASE ? "include" : "same-origin",
            headers: {
                Accept: "application/json",
                ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
                ...(csrf ? { "X-CSRF-Token": csrf } : {}),
                ...headers,
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: ctrl.signal,
        });
        let data = null;
        try {
            data = await res.json();
        } catch {
            /* resposta sem JSON */
        }
        if (!res.ok) {
            const e = data?.error;
            // No desenvolvimento, 5xx sem resposta JSON quase sempre é a API desligada (o proxy do site devolve erro).
            const apiDown = process.env.NODE_ENV === "development" && res.status >= 500 && data === null;
            const fallbackMessage = apiDown
                ? "A API da loja não está ligada (porta 4000). Rode \"npm run dev\" (liga site e API juntos) e tente de novo."
                : res.status === 404
                ? "Não conseguimos enviar seu pedido agora. Fale com a gente pelo WhatsApp que a gente resolve."
                : res.status >= 500
                    ? "O sistema da loja está fora do ar por um momento. Tente de novo ou fale com a gente pelo WhatsApp."
                    : `Não foi possível concluir a solicitação (erro HTTP ${res.status}).`;
            throw new ApiError(e?.message || fallbackMessage, {
                status: res.status,
                code: e?.code || "http_error",
                fields: e?.fields,
            });
        }
        if (data === null) throw new ApiError("Resposta inválida do servidor.", { status: res.status, code: "bad_response" });
        return data;
    } catch (err) {
        if (err instanceof ApiError) throw err;
        if (timedOut) throw new ApiError("O servidor demorou para responder.", { timeout: true, code: "timeout" });
        if (err?.name === "AbortError") throw new ApiError("Solicitação cancelada.", { aborted: true, code: "aborted" });
        throw new ApiError("Sem conexão com a loja. Verifique sua internet ou fale com a gente pelo WhatsApp.", { network: true, code: "network" });
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener?.("abort", onAbort);
    }
}

export const isAbort = (e) => e instanceof ApiError && e.aborted;
