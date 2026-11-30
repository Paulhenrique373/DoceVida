// Prêmio do DocesMatch guardado só durante esta visita (sessionStorage): quando a pessoa fecha o site, some.
// Assim um novo visitante, ou outra pessoa usando o mesmo celular, não herda o cupom de ninguém.
// Quem perder o código recupera digitando o mesmo telefone de novo (o servidor devolve o mesmo prêmio).
const KEY = "docevida:reward";

// Versões antigas guardavam o prêmio para sempre no aparelho: apaga esse resto.
try {
    window.localStorage.removeItem(KEY);
} catch {
    /* sem armazenamento */
}

export function getSavedReward() {
    try {
        const raw = window.sessionStorage.getItem(KEY);
        const r = raw ? JSON.parse(raw) : null;
        return r && typeof r.code === "string" ? r : null;
    } catch {
        return null;
    }
}

export function saveReward(reward) {
    try {
        window.sessionStorage.setItem(KEY, JSON.stringify(reward));
    } catch {
        /* sem armazenamento: o cliente ainda vê o código na tela */
    }
}

export function clearReward() {
    try {
        window.sessionStorage.removeItem(KEY);
    } catch {
        /* nada a limpar */
    }
}
