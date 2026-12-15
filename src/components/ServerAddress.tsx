"use client";

import { useState } from "react";
import { copyText } from "@/lib/connect-actions";
import { siteConfig } from "@/lib/config";

export function ServerAddress() {
  const [status, setStatus] = useState("");
  const host = siteConfig.java.host;
  return (
    <div className="ip-box">
      <button type="button" className="action ip" aria-label={`Copiar IP ${host}`} onClick={async () => {
        setStatus(await copyText(host) ? "IP copiada" : "Selecciona la IP para copiarla");
        setTimeout(() => setStatus(""), 3000);
      }}>
        {host}
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>
        </svg>
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
