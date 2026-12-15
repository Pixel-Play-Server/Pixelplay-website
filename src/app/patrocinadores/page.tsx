import Image from "next/image";
import Link from "next/link";
import { displayName, getAffiliates } from "@/lib/affiliates";

export const metadata = {
  title: "Patrocinadores",
  description: "Encuentra a los creadores de PixelPlay SMP por su skin y abre su invitación.",
};

export default function SponsorsPage() {
  const players = getAffiliates().filter((af, i, all) =>
    all.findIndex(p => p.minecraft.toLowerCase() === af.minecraft.toLowerCase()) === i
  );
  return (
    <main className="bound reading sponsors">
      <h1>Patrocinadores</h1>
      <p className="summary">¿Quién te trajo al SMP? Elige su skin para abrir la invitación y ver cómo reclamar un día de Pixel+ para los dos.</p>
      <ul className="roster">
        {players.map(af => (
          <li key={af.slug}>
            <Link href={`/${af.slug}`}>
              <strong>{displayName(af)}</strong>
              <Image width={190} height={456} src={`/smp/skins/${af.minecraft}.png`} alt="" unoptimized />
              <span>Ver invitación</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="answers">
        <h2>Antes de reclamar</h2>
        <details><summary>¿Qué necesito para usar la invitación?</summary><p>Entra al SMP y mantén la sesión abierta. En la página de tu patrocinador, escribe exactamente el nombre con el que estás jugando. La invitación es para jugadores nuevos y se puede reclamar una vez por cuenta de juego.</p></details>
        <details><summary>¿Necesito un patrocinador para jugar?</summary><p>Puedes <Link href="/conectar/java">descargar el modpack</Link> y entrar por tu cuenta. El enlace del patrocinador sirve para solicitar el beneficio de Pixel+.</p></details>
      </section>
    </main>
  );
}
