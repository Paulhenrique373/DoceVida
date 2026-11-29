// Prêmio do DocesMatch guardado neste aparelho (só para preencher o cupom no pedido).
const KEY = "docevida:reward";

export function getSavedReward() {
    try {
        const raw = window.localStorage.getItem(KEY);
        const r = raw ? JSON.parse(raw) : null;
        return r && typeof r.code === "string" ? r : null;
    } catch {
        return null;
    }
}

export function saveReward(reward) {
    try {
        window.localStorage.setItem(KEY, JSON.stringify(reward));
    } catch {
        /* sem armazenamento: o cliente ainda vê o código na tela */
    }
}

export function clearReward() {
    try {
        window.localStorage.removeItem(KEY);
    } catch {
        /* nada a limpar */
    }
}
