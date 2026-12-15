"use client";

import { useState } from "react";
import { API_BASE } from "@/lib/affiliates";

type Props = {
  affiliateSlug: string;
  streamerName: string;
};

export function AffiliateClaim({ affiliateSlug, streamerName }: Props) {
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/api/v1/affiliates/claim`, {
        method: "POST",
        signal: AbortSignal.timeout(9000),
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ affiliate: affiliateSlug, username }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || data.error || data.ok === false || (!data.ok && !data.message)) {
        setStatus("err");
        setMessage(data.error || data.message || "No se pudo reclamar");
        return;
      }
      setStatus("ok");
      setMessage(data.message || "¡Pixel+ activado por 1 día!");
    } catch {
      setStatus("err");
      setMessage("No se pudo confirmar la recompensa. Si ya enviaste tu solicitud, consulta a Soporte antes de repetirla.");
    }
  }

  return (
    <form className="affiliate-claim" onSubmit={submit}>
      <label className="affiliate-claim-label" htmlFor="mc-nick">
        Tu nick de Minecraft
      </label>
      <div className="affiliate-claim-row">
        <input
          id="mc-nick"
          className="affiliate-claim-input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Tu nombre de jugador"
          maxLength={16}
          autoComplete="off"
          spellCheck={false}
          required
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={status === "loading"}
        >
          {status === "loading" ? "…" : "Reclamar 1 día"}
        </button>
      </div>
      <p className="affiliate-claim-hint">
        Una invitación por jugador nuevo.
        Si se aprueba, tú y <strong>{streamerName}</strong> reciben{" "}
        <strong>1 día de Pixel+</strong>.
      </p>
      {message ? (
        <p
          className={
            status === "ok" ? "affiliate-claim-ok" : "affiliate-claim-err"
          }
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
