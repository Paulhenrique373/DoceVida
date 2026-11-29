import { memo, useRef, useState } from "react";
import { SIZE } from "./gameLogic";
import { posOf } from "./tileEngine";

// Cada peça é memoizada: só se redesenha quando ela própria muda.
// O movimento (troca, queda) usa só transform/opacity, que a placa de vídeo anima sem travar.
const Cell = memo(function Cell({ tile, emoji, label, selected, hint, bad, focusable, onDown, onMove, onUp, onKey, onSelect, onFocusCell }) {
  const pos = posOf(tile);
  const dying = tile.st === "dying";
  const falling = tile.drop > 0 && !dying;
  const cls = [
    "dm-tile", `c${tile.type}`,
    selected ? "selected" : "",
    dying ? "dm-boom" : "",
    falling ? `dm-fall-${tile.fk}` : "",
    falling && tile.st === "enter" ? "dm-in" : "",
    tile.st === "shuffle" ? "dm-shuffle" : "",
    bad ? "dm-shake" : "",
    hint ? "dm-hint" : "",
  ].filter(Boolean).join(" ");
  return (
    <div
      className={`dm-cell${tile.st === "swap" ? " swap" : ""}${dying ? " dying" : ""}`}
      style={{ "--r": tile.r, "--c": tile.c }}
    >
      <button
        type="button"
        className={cls}
        style={falling ? { "--drop": tile.drop, "--fall": `${tile.fall}s`, "--dl": `${tile.delay}s` } : undefined}
        data-pos={pos}
        tabIndex={focusable && !dying ? 0 : -1}
        disabled={dying}
        aria-label={label}
        onPointerDown={(event) => onDown(pos, event)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onFocus={() => onFocusCell(pos)}
        onKeyDown={(event) => onKey(pos, event)}
        onClick={(event) => { if (event.detail === 0) onSelect(pos); }} // Enter/Espaço (o toque já foi tratado no pointerdown)
      >
        <span>{emoji}</span>
      </button>
    </div>
  );
});

export default memo(function Board({ tiles, candies, selected, hint, badPair, busy, bump, floaters, onDown, onMove, onUp, onSelect }) {
  const gridRef = useRef(null);
  const [focusPos, setFocusPos] = useState(0);

  // Teclado: setas movem o foco; Enter/Espaço seleciona (pelo clique do botão) e o segundo doce troca.
  const onKey = (pos, event) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SIZE, ArrowDown: SIZE };
    if (event.key in moves) {
      const col = pos % SIZE;
      if ((event.key === "ArrowLeft" && col === 0) || (event.key === "ArrowRight" && col === SIZE - 1)) return;
      const next = pos + moves[event.key];
      if (next < 0 || next >= SIZE * SIZE) return;
      event.preventDefault?.();
      gridRef.current?.querySelector(`[data-pos="${next}"]`)?.focus();
      return;
    }
  };

  return (
    <div
      ref={gridRef}
      className={`dm-grid${bump ? ` dm-bump-${bump.n % 2}` : ""}`}
      style={bump ? { "--amp": bump.amp } : undefined}
      data-busy={busy ? "1" : "0"}
      role="group"
      aria-label="Tabuleiro de combinar doces. Use as setas e Enter para jogar."
    >
      {tiles.map((tile) => {
        const pos = posOf(tile);
        const candy = candies[tile.type];
        return (
          <Cell
            key={tile.id}
            tile={tile}
            emoji={candy?.emoji || "🍬"}
            label={`Linha ${tile.r + 1}, coluna ${tile.c + 1}: ${candy?.name || "doce"}`}
            selected={selected === pos}
            hint={Boolean(hint?.includes(pos))}
            bad={Boolean(badPair?.includes(pos))}
            focusable={pos === focusPos}
            onDown={onDown}
            onMove={onMove}
            onUp={onUp}
            onKey={onKey}
            onSelect={onSelect}
            onFocusCell={setFocusPos}
          />
        );
      })}
      {floaters.map((f) => (
        <span
          key={f.id}
          className={`dm-floater${f.big ? " big" : ""}`}
          style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}
          aria-hidden="true"
        >
          {f.text}
        </span>
      ))}
    </div>
  );
});
