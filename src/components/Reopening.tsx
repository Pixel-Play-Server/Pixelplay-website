"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { reopening } from "@/lib/reopening";

const deadline = Date.parse(reopening.at);
const units = ["días", "horas", "min", "seg"];

export function Reopening() {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) clearInterval(id);
    };
    const id = setInterval(tick, 1000);
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const n = seconds ?? 0;
  const numbers = [Math.floor(n / 86400), Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60];
  return (
    <div className="event">
      <p className="splash">{seconds === 0 ? "¡Ya volvimos!" : "¡Al fin volvemos!"}</p>
      {seconds === 0 ? (
        <p className="go-live">Helkovich y Los Randoms vuelven a jugar.<br />¿A quién le darías tus coordenadas?</p>
      ) : (
        <>
          <Link className="date-link" href={reopening.article}>
            <time dateTime={reopening.at}>{reopening.date} · {reopening.time}</time>
          </Link>
          <div className="countdown" role="timer" aria-label="Tiempo para la reapertura" aria-live="off">
            {numbers.map((value, i) => (
              <div key={units[i]}><b>{seconds === null ? "––" : String(value).padStart(2,"0")}</b>
                <span>{value === 1 && i < 2 ? units[i].slice(0,-1) : units[i]}</span></div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
