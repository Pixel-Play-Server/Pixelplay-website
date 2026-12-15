import Image from "next/image";
import Link from "next/link";
import { ServerAddress } from "@/components/ServerAddress";
import { siteConfig } from "@/lib/config";

export default function HomePage() {
  return (
    <main>
      <section className="vista">
        <Image src="/smp/valle.png" alt="" fill preload sizes="100vw" className="vista-art" />
        <div className="bound intro">
          <p className="eyebrow"><span className="signal" />Minecraft Java {siteConfig.java.versions} <span>·</span> NeoForge</p>
          <h1>PixelPlay <em>SMP</em></h1>
          <p className="lead">Helkovich y Los Randoms se disputan el servidor desde 2025. Construye una base, automatiza tu fábrica y elige a quién confiarle tus coordenadas.</p>
          <div className="actions">
            <Link className="action solid" href="/conectar/java">
              <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden fill="currentColor"><path d="M1 1h3v2h3v2h3v2h3v1h2v2h-2v1h-3v2H7v2H4v2H1z"/></svg>
              Cómo jugar
            </Link>
            <ServerAddress />
          </div>
        </div>
      </section>
      <section className="bound explore">
        <div className="section-row">
          <h2>Guías del servidor</h2>
          <Link className="text-link" href="/wiki">Ver toda la wiki</Link>
        </div>
        <div className="guides">
          <Link href="/blackjack" className="guide">
            <div className="cover"><Image src="/smp/principal.png" alt="Mesa de blackjack en el casino" fill sizes="(max-width: 720px) 100vw, 34vw" /></div>
            <div><span className="type">Casino</span><h3>Tu primera mano de blackjack</h3>
            <p>De 20 a 50 monedas en una ronda. Aprende cuándo subir la apuesta, pedir o plantarte.</p></div>
          </Link>
          <Link href="/wiki#bounty" className="guide">
            <div className="cover"><Image src="/smp/avatar.png" alt="Jugador en su base junto a la mesa de trabajo" fill sizes="(max-width: 720px) 100vw, 34vw" /></div>
            <div><span className="type">PvP</span><h3>¿Cuánto vale tu racha?</h3>
            <p>Consulta el precio de cada jugador con /bounty y descubre qué pasa cuando alguien te derrota.</p></div>
          </Link>
          <Link href="/wiki#industria" className="guide">
            <div className="cover"><Image src="/smp/gears.png" alt="Engranajes de Create en el taller" fill sizes="(max-width: 720px) 100vw, 34vw" /></div>
            <div><span className="type">Industria</span><h3>De la mina a la fábrica</h3>
            <p>Combina los engranajes de Create con las máquinas de Mekanism y vende tu producción.</p></div>
          </Link>
        </div>
      </section>
    </main>
  );
}
