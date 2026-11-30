import { useState } from "react";
import { Link } from "react-router-dom";
import { IS_DEMO, request } from "@/lib/api";
import { clearReward, saveReward } from "@/lib/reward";

const CHOICES = [
    { id: "discount", emoji: "💸", title: "10% de desconto", detail: "nos doces do seu pedido" },
    { id: "plush", emoji: "🧸", title: "Tati, a mini pelúcia", detail: "a coelhinha da DoceVida", photo: "/images/premio/tati-480.webp" },
];

// Fase necessária para o prêmio. No link de teste (build de demonstração) o prêmio aparece já na fase 1.
export const REWARD_MIN_LEVEL = IS_DEMO ? 1 : 5;

// Falhas passageiras (internet oscilando, servidor acordando, muita gente ao mesmo tempo): tenta de novo sozinho.
// É seguro repetir: o servidor entrega no máximo um prêmio por telefone.
const MAX_TRIES = 3;
const retryable = (err) => Boolean(err?.uncertain) || [502, 503, 504].includes(err?.status);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fmtDate = (iso) => new Date(iso).toLocaleDateString("pt-BR");

// Prêmio por concluir a fase 5: o cliente escolhe desconto ou pelúcia e recebe um cupom (gerado pelo servidor).
export default function RewardClaim({ level }) {
    // Sempre começa mostrando as duas opções ao vencer a fase, mesmo que este aparelho já tenha um cupom guardado.
    // Quem já resgatou digita o mesmo telefone e o servidor devolve o mesmo prêmio (sem criar outro).
    const [saved, setSaved] = useState(null);
    const [choice, setChoice] = useState("discount");
    const [phone, setPhone] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [already, setAlready] = useState(false);

    const claim = async () => {
        if (busy) return;
        setBusy(true);
        setError("");
        let lastError;
        for (let attempt = 1; attempt <= MAX_TRIES; attempt += 1) {
            try {
                const data = await request("/api/game/reward", { method: "POST", body: { phone, level, choice }, timeoutMs: 25000 });
                saveReward(data.reward);
                setAlready(Boolean(data.alreadyClaimed));
                setSaved(data.reward);
                setBusy(false);
                return;
            } catch (err) {
                lastError = err;
                if (!retryable(err) || attempt === MAX_TRIES) break;
                await wait(1500 * attempt);
            }
        }
        setError(lastError?.fields?.phone || lastError?.fields?.choice || lastError?.message || "Não foi possível gerar o prêmio. Tente de novo.");
        setBusy(false);
    };

    // Celular compartilhado (ou teste): deixa outra pessoa resgatar o prêmio dela, com o próprio telefone.
    const useAnotherPhone = () => {
        clearReward();
        setSaved(null);
        setAlready(false);
        setPhone("");
        setError("");
    };

    if (saved) {
        const plush = saved.kind === "plush";
        return (
            <div className="dm-reward" data-testid="reward-ready">
                <strong>{plush ? "🧸 A Tati é sua! Sua mini pelúcia está garantida!" : "💸 Seu desconto de 10% está garantido!"}</strong>
                <code className="dm-reward-code">{saved.code}</code>
                {already && <span>Este telefone já tinha um prêmio resgatado: aqui está o seu código.</span>}
                <span>Vale até {fmtDate(saved.expiresAt)}, uma vez só. Digite o código no campo “Cupom do jogo” ao finalizar o pedido.</span>
                <Link to="/produtos" className="dm-reward-link">Ir para os produtos →</Link>
                <button type="button" className="dm-reward-link" onClick={useAnotherPhone} data-testid="reward-other-phone" style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", fontSize: 12 }}>Não é seu? Resgatar com outro telefone</button>
            </div>
        );
    }

    return (
        <div className="dm-reward" data-testid="reward-form">
            <strong>🎁 Você ganhou um prêmio! Escolha o seu:</strong>
            <div className="dm-reward-choices" role="radiogroup" aria-label="Escolha seu prêmio">
                {CHOICES.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={choice === c.id} className={choice === c.id ? "on" : ""} onClick={() => setChoice(c.id)} data-testid={`reward-choice-${c.id}`}>
                        {c.photo ? <img src={c.photo} alt="Tati, a mini pelúcia coelhinha da DoceVida" width={480} height={439} loading="lazy" /> : <span>{c.emoji}</span>}<b>{c.title}</b><i>{c.detail}</i>
                    </button>
                ))}
            </div>
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Seu telefone com DDD" aria-label="Seu telefone com DDD" data-testid="reward-phone" />
            <small>Use o mesmo telefone do pedido: o cupom só vale para ele.</small>
            {error && <p className="dm-reward-error" role="alert">{error}</p>}
            <button type="button" className="dm-primary" onClick={claim} disabled={busy || phone.replace(/\D/g, "").length < 10} data-testid="reward-claim">
                {busy ? "GERANDO..." : "RESGATAR PRÊMIO"}
            </button>
        </div>
    );
}
