import Image from "next/image";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

export const metadata = { title: "Blog" };

export default function BlogPage() {
  const [latest, ...archive] = getAllPosts();
  return (
    <main className="bound reading">
      <p className="eyebrow">PixelPlay SMP</p>
      <h1>Blog</h1>
      <Link className="featured" href={`/blog/${latest.id}`}>
        <Image src={latest.image ?? "/smp/panorama.webp"} alt="Atardecer en el bosque de Minecraft" width={1120} height={630} sizes="(max-width: 760px) 95vw, 520px" />
        <div>
          <span className="type">{latest.tag} · {latest.dateLabel}</span>
          <h2>{latest.title}</h2>
          <p>{latest.excerpt}</p>
        </div>
      </Link>
      <section className="archive">
        <h2>Archivo de anuncios</h2>
        <p>Estas publicaciones reflejan las versiones y servicios disponibles en su fecha original.</p>
        <Link href="/blackjack"><time dateTime="2026-12-15">15 de diciembre de 2026</time><strong>Tu primera mano de blackjack</strong></Link>
        {archive.map(p => <Link key={p.id} href={`/blog/${p.id}`}>
          <time dateTime={p.date}>{p.dateLabel}</time><strong>{p.title}</strong>
        </Link>)}
      </section>
    </main>
  );
}
