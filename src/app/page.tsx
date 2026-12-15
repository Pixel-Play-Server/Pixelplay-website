import { PackDownload } from "@/components/PackDownload";
import Image from "next/image";
import Link from "next/link";
import { Reopening } from "@/components/Reopening";
import { modpack, reopening } from "@/lib/reopening";
import { homeTitle, homeDescription, socialPreview } from "@/lib/social";

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...socialPreview, url: "https://www.pixelplay.gg/", title: homeTitle, description: homeDescription },
};

export default function HomePage() {
  return (
    <main>
      <section className="spawn">
        <Image src="/smp/panorama.webp" alt="" fill unoptimized preload className="panorama" />
        <div className="spawn-menu">
          <h1 className="title-art"><Image src="/smp/pixelplay.png" alt="PixelPlay SMP" width={512} height={512} unoptimized preload /></h1>
          <Reopening />
          <div className="spawn-actions">
            <PackDownload className="game-button" launcher="modrinth">
              <svg width="21" height="21" viewBox="0 0 16 16" aria-hidden fill="currentColor"><path d="M6 1h4v6h4v2h-2v2h-2v2H6v-2H4V9H2V7h4zM1 13h2v1h10v-1h2v3H1z"/></svg>
              Modrinth (.mrpack)
            </PackDownload>
            <Link className="game-button stone" href="/conectar/java">Cómo jugar</Link>
          </div>
          <p className="pack-note">{modpack.paused ? "Descargas pausadas" : `Lunar Universal ${modpack.version} · Experimental`} · <PackDownload launcher="curseforge">CurseForge (.zip)</PackDownload></p>
        </div>
      </section>
      <div className="bulletin">
        <Link href={reopening.article} className="bound">
          <span>Noticias</span><strong>PixelPlay SMP reabre el 16 de diciembre</strong>
          <span>Leer anuncio</span>
        </Link>
      </div>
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
