"use client";

import { useEffect, useRef, useState } from "react";
import { createGame, type Mode } from "./game";
import styles from "./trail.module.css";

const labels = {
  idle: "Jugar",
  running: "Saltar",
  paused: "Continuar",
  over: "Reintentar",
};

export default function Trail() {
  const stage = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof createGame> | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    const instance = createGame(canvas.current!, setMode, setScore, setBest);
    game.current = instance;
    function keyboard(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (event.code === "Escape") instance.pause();
      if (!["Space", "ArrowUp"].includes(event.code)) return;
      if (
        event.target !== stage.current &&
        event.target instanceof Element &&
        event.target.closest("a, button, input, summary")
      )
        return;
      event.preventDefault();
      if (!event.repeat) instance.action();
    }
    window.addEventListener("keydown", keyboard);
    window.addEventListener("blur", instance.pause);
    document.addEventListener("visibilitychange", instance.pause);
    return () => {
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("blur", instance.pause);
      document.removeEventListener("visibilitychange", instance.pause);
      instance.destroy();
      game.current = null;
    };
  }, []);

  return (
    <div className={styles.machine}>
      <div className={styles.hud}>
        <span>
          Puntos <b>{score}</b>
        </span>
        <span>
          Récord <b>{best}</b>
        </span>
        <button
          type="button"
          className={styles.pause}
          disabled={mode !== "running" && mode !== "paused"}
          onClick={() => {
            if (mode === "paused") {
              game.current?.action();
              stage.current?.focus({ preventScroll: true });
            } else game.current?.pause();
          }}
          aria-label={mode === "paused" ? "Continuar partida" : "Pausar partida"}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={mode === "paused" ? "M3 1v14l12-7z" : "M2 1h4v14H2zM10 1h4v14h-4z"} />
          </svg>
        </button>
      </div>
      <button
        type="button"
        ref={stage}
        data-mode={mode}
        className={styles.stage}
        onPointerDown={(event) => {
          if (mode === "running" && event.isPrimary && event.button === 0) game.current?.action();
        }}
        onClick={(event) => {
          if (mode !== "running" || event.detail === 0) game.current?.action();
        }}
        aria-label={labels[mode]}
        aria-describedby="trail-help"
      >
        <canvas ref={canvas} width="320" height="156">
          Error 404
        </canvas>
        <span className={styles.overlay} aria-live="polite">
          {mode === "idle" && <span className={styles.hidden}>Error 404</span>}
          {mode === "over" && (
            <>
              ¡Pinchazo! <small>{score} puntos</small>
            </>
          )}
          {mode === "paused" && "En pausa"}
          {mode === "running" && score === 404 && <>¡Zorro real!</>}
        </span>
        <span className={styles.prompt}>
          <span className="game-button">
            {mode === "running" ? "↑" : "▶"} {labels[mode]}
          </span>
        </span>
      </button>
      <p className={styles.help} id="trail-help">
        <span>
          Toca el juego o pulsa <kbd>Espacio</kbd> para saltar.
        </span>{" "}
        <span>Esquiva las púas y recoge esmeraldas.</span>
      </p>
    </div>
  );
}
