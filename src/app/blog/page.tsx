import Image from "next/image";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

export const metadata = { title: "Blog" };

export default function BlogPage() {
  return (
    <main className="bound reading">
      <p className="eyebrow">PixelPlay SMP</p>
      <h1>Blog</h1>
      <Link className="featured" href="/blackjack">
        <Image src="/smp/principal.png" alt="La mesa del casino de PixelPlay" width={1440} height={900} sizes="(max-width: 760px) 95vw, 520px" />
        <div>
          <span className="type">Guía · 15 de diciembre de 2026</span>
          <h2>Tu primera mano de blackjack</h2>
          <p>Repasamos una ronda de principio a fin, desde elegir una silla hasta cobrar el premio. Incluye la guía para descargar.</p>
        </div>
      </Link>
      <section className="archive">
        <h2>Archivo de anuncios</h2>
        <p>Estas publicaciones reflejan las versiones y servicios disponibles en su fecha original.</p>
        {getAllPosts().map(p => <Link key={p.id} href={`/blog/${p.id}`}>
          <time dateTime={p.date}>{p.dateLabel}</time><strong>{p.title}</strong>
        </Link>)}
      </section>
    </main>
  );
}
