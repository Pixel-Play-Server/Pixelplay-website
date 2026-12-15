import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CopyTextButton } from "@/components/CopyIpButton";
import { AffiliateClaim } from "@/components/AffiliateClaim";
import {
  affiliateSlugs,
  displayName,
  getAffiliate,
} from "@/lib/affiliates";


type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return affiliateSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const af = getAffiliate(slug);
  if (!af) return { title: "Afiliado" };
  const name = displayName(af);
  return {
    title: `${name} · Patrocinador`,
    description: `Entra a PixelPlay con la invitación de ${name} y ambos reciben 1 día de Pixel+.`,
  };
}

export default async function AffiliatePage({ params }: Props) {
  const { slug } = await params;
  const af = getAffiliate(slug);
  if (!af) notFound();

  const name = displayName(af);
  return (
    <main className="bound reading invite">
      <Link className="text-link" href="/patrocinadores">Todos los patrocinadores</Link>
      <div className="invite-layout">
        <div className="player-stage">
          <Image src={`/smp/skins/${af.minecraft}.png`} alt={`Skin de ${name}`} width={190} height={456} unoptimized />
        </div>
        <section>
          <p className="eyebrow">Invitación de</p>
          <h1>{name}</h1>
          <p>Si acabas de llegar, entra al SMP con <Link href="/conectar/java">el modpack de PixelPlay</Link>. Mantén el juego abierto mientras reclamas la invitación.</p>
          <CopyTextButton variant="plain" className="copy-invite" label="Copiar enlace de invitación" text={`https://pixelplay.gg/${af.slug}`} />
          <AffiliateClaim affiliateSlug={af.slug} streamerName={name} />
          <p className="support-note">Para problemas con la invitación, contacta a <Link href="/soporte">Soporte</Link> con el nombre de tu patrocinador.</p>
        {(af.twitch || af.kick || af.youtube) && (
          <div className="affiliate-links">
            {af.twitch ? (
              <a className="btn btn-ghost" href={af.twitch} target="_blank" rel="noopener noreferrer">
                Twitch
              </a>
            ) : null}
            {af.kick ? (
              <a className="btn btn-ghost" href={af.kick} target="_blank" rel="noopener noreferrer">
                Kick
              </a>
            ) : null}
            {af.youtube ? (
              <a className="btn btn-ghost" href={af.youtube} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
            ) : null}
          </div>
        )}
        </section>
      </div>
    </main>
  );
}
