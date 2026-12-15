"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ServerAddress } from "./ServerAddress";

const pages = [
  ["/", "Inicio"], ["/conectar/java", "Cómo jugar"], ["/mapa", "Mapa"], ["/wiki", "Wiki"],
  ["/blog", "Blog"], ["/patrocinadores", "Patrocinadores"],
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <header className="mast" onKeyDown={e => {
      if (e.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="bound mast-inner">
        <Link href="/" className="mark" onClick={() => setOpen(false)}>
          <Image src="/smp/pixelplay.png" alt="PixelPlay" width={100} height={100} priority unoptimized />
        </Link>
        <button ref={trigger} className="menu-toggle" type="button" aria-expanded={open} aria-controls="navigation"
          onClick={() => setOpen(!open)} aria-label={open ? "Cerrar menú" : "Abrir menú"}>
          <svg viewBox="0 0 24 24" width="25" height="25" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d={open ? "M5 5l14 14M19 5L5 19" : "M2 5h20M2 12h20M2 19h20"}/>
          </svg>
        </button>
        <nav id="navigation" aria-label="Principal" className={open ? "mast-links visible" : "mast-links"}>
          {pages.map(([url, name]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)}
              aria-current={(url === "/" ? pathname === "/" : pathname.startsWith(url)) ? "page" : undefined}>{name}</Link>
          ))}
        </nav>
        <ServerAddress />
      </div>
    </header>
  );
}
