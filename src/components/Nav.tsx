"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { siteConfig } from "@/lib/config";

const pages = [
  ["/", "Inicio"], ["/conectar/java", "Cómo jugar"], ["/wiki", "Wiki"],
  ["/blackjack", "Blackjack"], ["/blog", "Blog"], ["/soporte", "Soporte"],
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
        <a className="community" href={siteConfig.discord} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          <svg width="22" height="18" viewBox="0 0 24 19" fill="currentColor" aria-hidden>
            <path d="M20.3 1.6A19 19 0 0 0 15.6.1l-.6 1.3a18 18 0 0 0-6 0L8.4.1a19 19 0 0 0-4.7 1.5C.7 6 .1 10.5.3 14.8a19 19 0 0 0 5.8 3l1.3-2.1-1.9-1 .5-.4a14.4 14.4 0 0 0 12 0l.5.4-1.9 1 1.3 2.1a19 19 0 0 0 5.8-3c.2-4.3-.4-8.8-3.4-13.2ZM8 12.4c-1.2 0-2.1-1.1-2.1-2.5s.9-2.5 2.1-2.5 2.2 1.1 2.2 2.5S9.2 12.4 8 12.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.5s1-2.5 2.2-2.5 2.1 1.1 2.1 2.5-.9 2.5-2.1 2.5Z"/>
          </svg>Discord
        </a>
      </div>
    </header>
  );
}
