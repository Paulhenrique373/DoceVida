import { useState } from "react";
import { Link } from "react-router-dom";
import { IS_DEMO, request } from "@/lib/api";
import { getSavedReward, saveReward } from "@/lib/reward";

const CHOICES = [
    { id: "discount", emoji: "💸", title: "10% de desconto", detail: "nos doces do seu pedido" },
    { id: "plush", emoji: "🧸", title: "Tati, a mini pelúcia", detail: "a coelhinha da DoceVida", photo: "/images/premio/tati-480.webp" },
];

// Fase necessária para o prêmio. No link de teste (build de demonstração) o prêmio aparece já na fase 1.
export const REWARD_MIN_LEVEL = IS_DEMO ? 1 : 5;

const fmtDate = (iso) => new Date(iso).toLocaleDateString("pt-BR");

// Prêmio por concluir a fase 5: o cliente escolhe desconto ou pelúcia e recebe um cupom (gerado pelo servidor).
export default function RewardClaim({ level }) {
    const [saved, setSaved] = useState(getSavedReward);
    const [choice, setChoice] = useState("discount");
    const [phone, setPhone] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const claim = async () => {
        setBusy(true);
        setError("");
        try {
            const data = await request("/api/game/reward", { method: "POST", body: { phone, level, choice } });
            saveReward(data.reward);
            setSaved(data.reward);
        } catch (err) {
            setError(err.fields?.phone || err.fields?.choice || err.message);
        } finally {
            setBusy(false);
        }
    };

    if (saved) {
        const plush = saved.kind === "plush";
        return (
            <div className="dm-reward" data-testid="reward-ready">
                <strong>{plush ? "🧸 A Tati é sua! Sua mini pelúcia está garantida!" : "💸 Seu desconto de 10% está garantido!"}</strong>
                <code className="dm-reward-code">{saved.code}</code>
                <span>Vale até {fmtDate(saved.expiresAt)}, uma vez só. Digite o código no campo “Cupom do jogo” ao finalizar o pedido.</span>
                <Link to="/produtos" className="dm-reward-link">Ir para os produtos →</Link>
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
