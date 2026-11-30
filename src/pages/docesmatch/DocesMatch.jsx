import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowLeft, Award, Coins, Heart, Lightbulb, RotateCcw, ShoppingBag, Sparkles, Trophy, Zap } from "lucide-react";
import "./DocesMatch.css";
import RewardClaim, { REWARD_MIN_LEVEL } from "./RewardClaim";
import { getSavedReward } from "@/lib/reward";
import Board from "./Board";
import {
  INTRO_MS, boardFromTiles, centerOf, dropTiles, fallSeconds, markDying, retypeTiles, settleTiles, swapTiles, tilesFromBoard,
} from "./tileEngine";
import {
  SIZE,
  applyRainbow,
  findMatches,
  findPossibleMove,
  goalForLevel,
  levelReward,
  makeBoard,
  movesForLevel,
  resolveCascades,
  shuffleBoard,
} from "./gameLogic";

const STORAGE_KEY = "docevida-doces-match-v1";
const SWIPE_MIN = 16; // distância mínima (px) para contar como arrastar
// A ordem precisa ter o mesmo tamanho de CANDY_COUNT em gameLogic.js.
const CANDIES = [
  { id: "morango", emoji: "🍓", name: "Moranguinho" },
  { id: "doce", emoji: "🍬", name: "Bala" },
  { id: "cupcake", emoji: "🧁", name: "Cupcake" },
  { id: "cookie", emoji: "🍪", name: "Cookie" },
  { id: "donut", emoji: "🍩", name: "Rosquinha" },
  { id: "choco", emoji: "🍫", name: "Chocolate" },
];
const SHOP = [
  { id: "extraMoves", name: "+3 movimentos", description: "Mais chances para concluir uma fase.", cost: 80, icon: "👟", type: "consumable" },
  { id: "rainbow", name: "Doce arco-íris", description: "Remove na hora todos os doces do tipo mais comum do tabuleiro, sem gastar jogada.", cost: 120, icon: "🌈", type: "consumable" },
  { id: "themeNight", name: "Tema noite retrô", description: "Desbloqueia uma aparência noturna para o tabuleiro.", cost: 180, icon: "🌙", type: "theme" },
];
const ACHIEVEMENTS = [
  { id: "firstMatch", title: "Primeira combinação", detail: "Faça sua primeira combinação.", icon: "🍭" },
  { id: "score500", title: "Docinho de ouro", detail: "Marque 500 pontos em uma fase.", icon: "⭐" },
  { id: "level3", title: "Mestre confeiteiro", detail: "Chegue à fase 3.", icon: "👑" },
  { id: "rich", title: "Cofrinho cheio", detail: "Junte 250 moedas ao longo do jogo.", icon: "🪙" },
  { id: "combo", title: "Combo delicioso", detail: "Combine 5 ou mais doces de uma vez.", icon: "💥" },
  { id: "chain", title: "Reação em cadeia", detail: "Provoque 3 combinações seguidas com uma única jogada.", icon: "🔥" },
];

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch { return {}; }
}

const CONFETTI_COLORS = ["#ff6f9f", "#ffc94d", "#7fdcc0", "#7cc4ff", "#b79cff"];
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100, delay: (i % 9) * 0.09, size: 7 + (i % 4) * 2, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

// Tempos da animação (ms). Quedas duram conforme a distância (ver fallSeconds em tileEngine.js).
const SWAP_MS = 150; // doces deslizam um para o lugar do outro
const POP_MS = 130; // tempo do "estouro" até os de cima começarem a cair
const DYING_MS = 240; // quanto tempo a peça estourada fica na tela antes de sumir
const prefersReducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function DocesMatch() {
  const saved = useMemo(loadSaved, []);
  const [tiles, setTiles] = useState(() => tilesFromBoard(makeBoard(), { intro: true }));
  const [selected, setSelected] = useState(null);
  const [moves, setMoves] = useState(() => movesForLevel(Math.max(1, Number(saved.level) || 1)));
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(Math.max(1, Number(saved.level) || 1));
  const [coins, setCoins] = useState(Math.max(0, Number(saved.coins) || 0));
  const [totalCoins, setTotalCoins] = useState(Math.max(0, Number(saved.totalCoins) || 0));
  const [best, setBest] = useState(Math.max(0, Number(saved.best) || 0));
  const [unlocked, setUnlocked] = useState(Array.isArray(saved.unlocked) ? saved.unlocked : []);
  const [inventory, setInventory] = useState(saved.inventory && typeof saved.inventory === "object" ? saved.inventory : {});
  const [owned, setOwned] = useState(Array.isArray(saved.owned) ? saved.owned : []);
  const [activeTab, setActiveTab] = useState("game");
  const [message, setMessage] = useState("Toque ou arraste para combinar 3 doces iguais!");
  const [busy, setBusy] = useState(true); // libera quando a entrada das peças termina
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  // Já concluiu a fase do prêmio alguma vez? (guardado no aparelho; quem já passou da fase 5, ou já fez 1100+ pontos nela, também conta)
  const [prizeWon, setPrizeWon] = useState(Boolean(saved.prizeWon) || Number(saved.level) > REWARD_MIN_LEVEL || (Number(saved.level) >= REWARD_MIN_LEVEL && Number(saved.best) >= goalForLevel(REWARD_MIN_LEVEL)));
  const [showPrize, setShowPrize] = useState(false);
  const [reward, setReward] = useState(0);
  const [theme, setTheme] = useState(saved.theme === "night" ? "night" : "day");
  const [totalMatches, setTotalMatches] = useState(Number(saved.totalMatches) || 0);
  const [floaters, setFloaters] = useState([]); // pontos que sobem do lugar onde os doces estouraram
  const [bump, setBump] = useState(null); // balanço do tabuleiro em combos
  const [badPair, setBadPair] = useState(null); // troca inválida (animação de "balançar")
  const [hint, setHint] = useState(null);
  const runId = useRef(0); // identifica a animação em andamento (reiniciar a fase cancela a anterior)
  const [popup, setPopup] = useState(null); // texto que sobe sobre o tabuleiro (pontos/combo)

  const genRef = useRef(0);
  const timers = useRef([]);
  const drag = useRef(null);
  const hintId = useRef(0);
  const api = useRef({});
  const later = (fn, ms) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  // Fontes do jogo: carregadas sem bloquear a página (se falharem, o jogo usa a fonte do sistema).
  useEffect(() => {
    if (document.getElementById("dm-fonts")) return;
    const link = document.createElement("link");
    link.id = "dm-fonts"; link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800;900&family=Press+Start+2P&display=swap";
    document.head.appendChild(link);
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => setBusy(false), INTRO_MS);
    return () => window.clearTimeout(id);
  }, []);
  const board = useMemo(() => boardFromTiles(tiles), [tiles]);

  const goal = goalForLevel(level);
  const progress = Math.min(100, Math.round((score / goal) * 100));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ level, coins, totalCoins, best, unlocked, inventory, owned, theme, totalMatches, prizeWon }));
  }, [level, coins, totalCoins, best, unlocked, inventory, owned, theme, totalMatches, prizeWon]);

  useEffect(() => {
    if (!gameOver && !showPrize) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [gameOver, showPrize]);

  const award = (id) => setUnlocked((current) => (current.includes(id) ? current : [...current, id]));

  const startLevel = (nextLevel = level) => {
    const id = ++runId.current;
    setTiles(tilesFromBoard(makeBoard(), { intro: true })); setSelected(null); setHint(null); setBadPair(null); setPopup(null); setFloaters([]);
    setMoves(movesForLevel(nextLevel)); setScore(0); setGameOver(false); setWon(false); setBusy(true);
    later(() => { if (runId.current === id) setBusy(false); }, INTRO_MS);
    setLevel(nextLevel); setMessage(`Fase ${nextLevel}: alcance ${goalForLevel(nextLevel)} pontos!`);
  };

  const finishIfNeeded = (newScore, remainingMoves) => {
    if (newScore >= goal) {
      const bonus = levelReward(level, remainingMoves);
      setWon(true); setGameOver(true); setReward(bonus);
      if (level >= REWARD_MIN_LEVEL) setPrizeWon(true);
      setMessage("Fase concluída! Você é um talento da confeitaria!");
      setBest((b) => Math.max(b, newScore));
      setCoins((c) => c + bonus); setTotalCoins((c) => c + bonus);
      if (newScore >= 500) award("score500");
      if (level + 1 >= 3) award("level3");
      if (totalCoins + bonus >= 250) award("rich");
    } else if (remainingMoves <= 0) {
      setGameOver(true); setWon(false);
      setMessage("As jogadas acabaram! Tente de novo e alcance a meta.");
      setBest((b) => Math.max(b, newScore));
    }
  };

  // Toca a jogada em etapas: os doces estouram, os de cima caem com quique, e se houver cascata repete.
  // Tudo é calculado antes e agendado; os pontos sobem a cada etapa e vitória/derrota só aparece no fim.
  const playSequence = (startTiles, result, baseScore, remainingMoves, buildMessage, lead = 0) => {
    const id = ++runId.current;
    const alive = () => runId.current === id;
    const k = prefersReducedMotion() ? 0.25 : 1;
    let t = lead;
    let running = baseScore;
    let current = startTiles;
    setBusy(true); setTiles(startTiles);
    result.steps.forEach((step, i) => {
      const gen = ++genRef.current;
      const dying = markDying(current, step.cleared, gen);
      const { tiles: dropped, maxDrop } = dropTiles(dying, step.after, gen);
      const fallMs = fallSeconds(maxDrop) * 1000 * k;
      const center = centerOf(step.cleared);
      const popAt = t;
      later(() => { if (alive()) setTiles(dying); }, popAt);
      t += POP_MS * k;
      later(() => {
        if (!alive()) return;
        running += step.gained;
        setScore(running); setTiles(dropped);
        addFloater(i > 0 ? `x${i + 1}  +${step.gained}` : `+${step.gained}`, i > 0 || step.cleared.length >= 5, center);
        if (i > 0 || step.cleared.length >= 5) setBump({ n: ++genRef.current, amp: i >= 2 ? 5 : i >= 1 ? 3 : 2 });
      }, t);
      later(() => { if (alive()) setTiles((prev) => prev.filter((x) => !(x.st === "dying" && x.gen === gen))); }, popAt + DYING_MS * k);
      current = dropped.filter((x) => x.st !== "dying");
      t += fallMs;
    });
    later(() => {
      if (!alive()) return;
      let finalBoard = result.board;
      let note = "";
      if (!findPossibleMove(finalBoard)) {
        finalBoard = shuffleBoard(finalBoard);
        note = " Sem jogadas possíveis: embaralhei os doces!";
        setTiles((prev) => retypeTiles(settleTiles(prev), finalBoard));
        later(() => { if (alive()) setTiles(settleTiles); }, 650);
      }
      const newScore = baseScore + result.gained;
      const earned = Math.floor(result.gained / 100);
      setScore(newScore); setCoins((c) => c + earned); setTotalCoins((c) => c + earned);
      if (totalCoins + earned >= 250) award("rich");
      finishIfNeeded(newScore, remainingMoves);
      if (newScore < goal && remainingMoves > 0) setMessage(buildMessage(earned, note));
      setBusy(false);
    }, Math.max(0, t - 50 * k)); // libera o toque um pouquinho antes do último pouso terminar, para o jogo ficar ágil
  };

  const addFloater = (text, big, center) => {
    const id = ++genRef.current;
    setFloaters((list) => [...list.slice(-5), { id, text, big, x: center.x, y: center.y }]);
    later(() => setFloaters((list) => list.filter((f) => f.id !== id)), 900);
  };

  const showPopup = (title, points) => {
    const id = Date.now() + Math.random();
    setPopup({ id, title, points });
    later(() => setPopup((p) => (p && p.id === id ? null : p)), 1100);
  };

  const coinText = (earned) => (earned ? ` e ${earned} moeda${earned > 1 ? "s" : ""}` : "");

  const trySwap = (from, to) => {
    const k = prefersReducedMotion() ? 0.25 : 1;
    const swapMs = SWAP_MS * k;
    const next = [...board];
    [next[from], next[to]] = [next[to], next[from]];
    if (!findMatches(next).size) {
      // Troca sem combinação: os doces deslizam, balançam e voltam para o lugar. Não gasta jogada.
      const id = ++runId.current;
      setSelected(null); setHint(null); setBusy(true);
      setTiles((prev) => swapTiles(prev, from, to));
      later(() => { if (runId.current === id) { setTiles((prev) => swapTiles(prev, from, to)); setBadPair([from, to]); } }, swapMs);
      later(() => { if (runId.current === id) { setTiles(settleTiles); setBadPair(null); setBusy(false); } }, swapMs * 2 + 140);
      setMessage("Essa troca não formou combinação. Tente outra! (Essa não gasta jogada.)");
      return;
    }
    const remaining = moves - 1;
    setSelected(null); setHint(null); setMoves(remaining);
    const result = resolveCascades(next);
    setTotalMatches((m) => m + 1); award("firstMatch");
    if (result.longest >= 5) award("combo");
    if (result.chain >= 3) award("chain");
    showPopup(result.chain >= 2 ? `COMBO x${result.chain}!` : "Delícia!", result.gained);
    playSequence(swapTiles(tiles, from, to), result, score, remaining, (earned, note) => {
      const lead = result.chain >= 2 ? `Combo x${result.chain}!` : "Delícia!";
      return `${lead} +${result.gained} pontos${coinText(earned)}.${note}`;
    }, swapMs);
  };

  // Toque: o doce reage assim que o dedo encosta (pointerdown), sem esperar soltar.
  const handleTile = (index) => {
    if (busy || gameOver) return false;
    setHint(null);
    if (selected === null) { setSelected(index); return false; }
    if (selected === index) { setSelected(null); return false; }
    const adjacent = Math.abs(Math.floor(selected / SIZE) - Math.floor(index / SIZE)) + Math.abs((selected % SIZE) - (index % SIZE)) === 1;
    if (!adjacent) { setSelected(index); return false; }
    trySwap(selected, index);
    return true;
  };

  // Sempre aponta para os valores da renderização mais recente; os handlers abaixo ficam estáveis (não quebram o memo das peças).
  api.current = { busy, gameOver, press: handleTile, swipe: (from, to) => { setSelected(null); setHint(null); trySwap(from, to); } };

  const onDown = useCallback((index, event) => {
    const s = api.current;
    if (s.busy || s.gameOver) return;
    drag.current = { index, x: event.clientX, y: event.clientY, done: false };
    if (s.press(index)) drag.current.done = true;
  }, []);
  // Arrastar o dedo troca assim que passa de SWIPE_MIN, sem esperar soltar.
  const onMove = useCallback((event) => {
    const d = drag.current;
    if (!d || d.done) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    d.done = true;
    let row = Math.floor(d.index / SIZE);
    let col = d.index % SIZE;
    if (Math.abs(dx) > Math.abs(dy)) col += dx > 0 ? 1 : -1; else row += dy > 0 ? 1 : -1;
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return;
    api.current.swipe(d.index, row * SIZE + col);
  }, []);
  const onUp = useCallback(() => { drag.current = null; }, []);
  const onSelect = useCallback((index) => { const s = api.current; if (!s.busy && !s.gameOver) s.press(index); }, []);

  const showHint = () => {
    if (busy || gameOver) return;
    const move = findPossibleMove(board);
    if (!move) return;
    const id = ++hintId.current; // um segundo "dica" não deve ser apagado pelo timer do primeiro
    setSelected(null); setHint(move);
    setMessage("Dica: troque os doces que estão piscando.");
    later(() => { if (hintId.current === id) setHint(null); }, 3000);
  };

  const buyItem = (item) => {
    if (item.type === "theme" && owned.includes(item.id)) { setTheme("night"); setMessage("Tema noite retrô ativado!"); return; }
    if (coins < item.cost) { setMessage("Você ainda não tem moedas suficientes."); return; }
    setCoins((c) => c - item.cost);
    if (item.type === "theme") { setOwned((o) => [...o, item.id]); setTheme("night"); }
    else setInventory((i) => ({ ...i, [item.id]: (i[item.id] || 0) + 1 }));
    setMessage(`${item.name} comprado!`);
  };

  const usePower = (id) => {
    if (!inventory[id] || gameOver || busy) return;
    if (id === "extraMoves") {
      setMoves((m) => m + 3);
      setInventory((i) => ({ ...i, extraMoves: i.extraMoves - 1 }));
      setMessage("+3 movimentos adicionados!");
    }
    if (id === "rainbow") {
      const result = applyRainbow(board);
      setInventory((i) => ({ ...i, rainbow: i.rainbow - 1 })); setSelected(null); setHint(null);
      showPopup("🌈 Arco-íris!", result.gained);
      playSequence(tiles, result, score, moves, (earned, note) => `Arco-íris! Todos os ${CANDIES[result.target].emoji} sumiram: +${result.gained} pontos${coinText(earned)}.${note}`);
    }
  };

  return (
    <div className={`dm-page ${theme === "night" ? "dm-night" : ""}`}>
      <div className="dm-shell">
        <header className="dm-hero">
          <Link to="/" className="dm-back" aria-label="Voltar para a DoceVida"><ArrowLeft size={18} /><span>Voltar</span></Link>
          <div className="dm-pixel-stamp">★ ARCADE DE DOCES ★</div>
          <div className="dm-logo-row"><span className="dm-big-candy">🍓</span><div><p className="dm-kicker">DOCEVIDA APRESENTA</p><h1>DOCES <span>MATCH</span></h1><p className="dm-subtitle">Uma aventura açucarada em pixels!</p></div><span className="dm-big-candy">🍬</span></div>
          <div className="dm-stats">
            <div><Coins size={17}/><span><small>MOEDAS</small><strong>{coins}</strong></span></div>
            <div><Trophy size={17}/><span><small>RECORDE</small><strong>{best}</strong></span></div>
            <div><Sparkles size={17}/><span><small>FASE</small><strong>{level}</strong></span></div>
          </div>
        </header>

        <nav className="dm-tabs" aria-label="Menu do jogo">
          <button className={activeTab === "game" ? "active" : ""} onClick={() => setActiveTab("game")}><Zap size={16}/> JOGAR</button>
          <button className={activeTab === "shop" ? "active" : ""} onClick={() => setActiveTab("shop")}><ShoppingBag size={16}/> LOJINHA</button>
          <button className={activeTab === "achievements" ? "active" : ""} onClick={() => setActiveTab("achievements")}><Award size={16}/> CONQUISTAS <span className="dm-tab-count">{unlocked.length}/{ACHIEVEMENTS.length}</span></button>
        </nav>

        {activeTab === "game" && <section className="dm-game-layout">
          <div className="dm-play-area">
            <div className={`dm-prize ${level >= REWARD_MIN_LEVEL ? "done" : ""}`} data-testid="game-prize-banner">
              <div className="dm-prize-row"><span aria-hidden="true">{level >= REWARD_MIN_LEVEL ? "🎉" : "🎁"}</span>
                {level >= REWARD_MIN_LEVEL
                  ? <div><b>Prêmio liberado!</b> Conclua esta fase e escolha: 10% de desconto ou 1 pelúcia.</div>
                  : <div><b>Chegue na fase {REWARD_MIN_LEVEL}</b> e ganhe 10% de desconto ou 1 pelúcia na DoceVida!</div>}
              </div>
              {level >= REWARD_MIN_LEVEL && <button type="button" onClick={() => setShowPrize(true)} data-testid="game-see-reward" style={{ marginTop: 10, width: "100%", padding: "11px 14px", borderRadius: 14, border: "2px solid rgba(60,120,60,.35)", background: "#fff", color: "#2f6b3a", fontWeight: 900, fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}>🎁 VER MINHA RECOMPENSA</button>}
              {level < REWARD_MIN_LEVEL && <><div className="dm-prize-bar" role="progressbar" aria-valuemin={0} aria-valuemax={REWARD_MIN_LEVEL} aria-valuenow={level - 1}><div style={{ width: `${Math.min(100, ((level - 1) / REWARD_MIN_LEVEL) * 100)}%` }} /></div><small>Você está na fase {level} de {REWARD_MIN_LEVEL}</small></>}
            </div>
            <div className="dm-level-row">
              <div><span className="dm-mini-label">FASE {level}</span><h2>{level === 1 ? "Primeiros docinhos" : level < 4 ? "Desafio confeiteiro" : "Lenda da doceria"}</h2></div>
              <div className="dm-level-actions">
                <button className="dm-icon-btn" onClick={showHint} disabled={busy || gameOver} aria-label="Mostrar uma dica" title="Dica"><Lightbulb size={18}/></button>
                <button className="dm-icon-btn" onClick={() => startLevel(level)} aria-label="Reiniciar fase" title="Reiniciar fase"><RotateCcw size={18}/></button>
              </div>
            </div>
            <div className="dm-progress"><div style={{ width: `${progress}%` }}/></div>
            <div className="dm-goal-line"><span>Meta: <b>{goal} pontos</b></span><span>{score} / {goal}</span></div>
            <div className="dm-board-wrap">
            {popup && <div key={popup.id} className="dm-popup" aria-hidden="true"><strong>{popup.title}</strong><span>+{popup.points}</span></div>}
            <div className="dm-board">
              <Board tiles={tiles} candies={CANDIES} selected={selected} hint={hint} badPair={badPair} busy={busy} bump={bump} floaters={floaters} onDown={onDown} onMove={onMove} onUp={onUp} onSelect={onSelect} />
            </div>
            </div>
            <div className="dm-message" role="status">{message}</div>
            <div className="dm-game-bottom"><div className="dm-moves"><Heart size={17}/><span><small>JOGADAS</small><strong>{moves}</strong></span></div><div className="dm-powerups">
              <button disabled={!inventory.extraMoves || gameOver} onClick={() => usePower("extraMoves")} title="Usar +3 movimentos">👟 <span>+3</span><i>{inventory.extraMoves || 0}</i></button>
              <button disabled={!inventory.rainbow || gameOver} onClick={() => usePower("rainbow")} title="Usar doce arco-íris">🌈 <i>{inventory.rainbow || 0}</i></button>
            </div></div>
            {gameOver && createPortal(
              <div className={`dm-end-portal ${theme === "night" ? "dm-night" : ""}`}>
            <div className="dm-end-overlay" role="dialog" aria-modal="true" aria-label={won ? "Fase concluída" : "Fim de jogo"}><div className="dm-end-card">
              {won && <div className="dm-confetti" aria-hidden="true">{CONFETTI.map((c, i) => <i key={i} style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, width: c.size, height: c.size * 1.6, background: c.color }} />)}</div>}
              <div className="dm-end-emoji">{won ? "🏆" : "🍪"}</div>
              <h3>{won ? "Fase concluída!" : "Fim de jogo!"}</h3>
              {won && <div className="dm-coins-pill">🪙 +{reward} <small>moedas de bônus</small></div>}
              <p>{won ? "1 moeda a mais por cada jogada que sobrou." : "Quase lá! Tente outra vez."}</p>
              {won && level >= REWARD_MIN_LEVEL && <RewardClaim level={level} />}
              <button className="dm-primary" onClick={() => startLevel(won ? level + 1 : level)}>{won ? "PRÓXIMA FASE" : "TENTAR NOVAMENTE"} →</button>
            </div></div>
              </div>,
              document.body
            )}
            {showPrize && createPortal(
              <div className={`dm-end-portal ${theme === "night" ? "dm-night" : ""}`}>
                <div className="dm-end-overlay" role="dialog" aria-modal="true" aria-label="Minha recompensa" data-testid="game-reward-panel" onClick={(e) => { if (e.target === e.currentTarget) setShowPrize(false); }}>
                  <div className="dm-end-card">
                    <div className="dm-end-emoji">🎁</div>
                    <h3>Minha recompensa</h3>
                    {getSavedReward() || prizeWon
                      ? <RewardClaim level={Math.max(level, REWARD_MIN_LEVEL)} showSaved />
                      : <p data-testid="game-reward-locked">Vença a <b>fase {REWARD_MIN_LEVEL}</b> para liberar seu prêmio: 10% de desconto ou 1 pelúcia. Você está na fase {level}!</p>}
                    <button className="dm-primary" onClick={() => setShowPrize(false)} data-testid="game-reward-close">FECHAR</button>
                  </div>
                </div>
              </div>,
              document.body
            )}
          </div>
          <aside className="dm-side-panel">
            <div className="dm-side-card"><span className="dm-side-icon">🎯</span><h3>COMO JOGAR</h3><ol><li>Arraste um doce para o vizinho ou toque em um e depois no outro.</li><li>Combine 3 ou mais iguais.</li><li>Combinações em cadeia valem mais: x2, x3...</li><li>Travou? Use a lâmpada para ver uma dica.</li></ol></div>
            <div className="dm-side-card dm-side-highlight"><span className="dm-side-icon">🪙</span><h3>DOCE ECONOMIA</h3><p>Ganhe moedas combinando doces e conclua fases para receber bônus.</p><button className="dm-secondary" onClick={() => setActiveTab("shop")}>VISITAR LOJINHA</button></div>
            <div className="dm-side-card"><span className="dm-side-icon">🎒</span><h3>SEUS PODERES</h3><p>Movimentos extras: <b>{inventory.extraMoves || 0}</b></p><p>Doces arco-íris: <b>{inventory.rainbow || 0}</b></p></div>
          </aside>
        </section>}

        {activeTab === "shop" && <section className="dm-content-panel"><div className="dm-section-heading"><span className="dm-side-icon">🛍️</span><div><p className="dm-kicker">TROQUE SUAS MOEDAS</p><h2>Lojinha pixel</h2><p>Pequenos poderes para uma grande aventura.</p></div><div className="dm-wallet"><Coins size={18}/>{coins}</div></div><div className="dm-shop-grid">{SHOP.map((item) => { const isOwned = owned.includes(item.id); const cant = !(item.type === "theme" && isOwned) && coins < item.cost; return <article className={`dm-shop-item ${cant ? "cant" : ""}`} key={item.id}><div className="dm-shop-art">{item.icon}</div><h3>{item.name}</h3><p>{item.description}</p><div className="dm-shop-footer"><span><Coins size={15}/>{item.cost}</span><button className="dm-primary" disabled={item.type === "theme" && isOwned && theme === "night"} onClick={() => buyItem(item)}>{item.type === "theme" && isOwned ? (theme === "night" ? "EQUIPADO" : "EQUIPAR") : "COMPRAR"}</button></div></article>; })}</div><button className="dm-secondary dm-reset-theme" onClick={() => { setTheme("day"); setMessage("Tema clássico ativado!"); }}>VOLTAR AO TEMA CLÁSSICO</button></section>}

        {activeTab === "achievements" && <section className="dm-content-panel"><div className="dm-section-heading"><span className="dm-side-icon">🏆</span><div><p className="dm-kicker">CADA DOCE CONTA</p><h2>Conquistas</h2><p>Complete desafios para se tornar uma lenda da doceria.</p></div></div><div className="dm-achievement-grid">{ACHIEVEMENTS.map((item) => { const done = unlocked.includes(item.id); return <article key={item.id} className={`dm-achievement ${done ? "done" : ""}`}><div className="dm-achievement-icon">{done ? item.icon : "🔒"}</div><div><h3>{item.title}</h3><p>{item.detail}</p><span>{done ? "✓ CONQUISTADA" : "AINDA NÃO CONQUISTADA"}</span></div></article>; })}</div><div className="dm-total-stats"><div><strong>{totalMatches}</strong><span>combinações feitas</span></div><div><strong>{totalCoins}</strong><span>moedas conquistadas</span></div><div><strong>{unlocked.length}/{ACHIEVEMENTS.length}</strong><span>conquistas</span></div></div></section>}
        <footer className="dm-footer"><span>♥ FEITO COM AÇÚCAR E PIXELS ♥</span><p>Doces Match · Um joguinho da DoceVida</p><button onClick={() => { if (window.confirm("Isso apagará o progresso salvo deste jogo neste dispositivo. Continuar?")) { localStorage.removeItem(STORAGE_KEY); window.location.reload(); } }}>REINICIAR TODO O PROGRESSO</button></footer>
      </div>
    </div>
  );
}
