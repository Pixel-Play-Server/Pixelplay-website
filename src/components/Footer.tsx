import Link from "next/link";
import { siteConfig } from "@/lib/config";

export function Footer() {
  return (
    <footer className="end">
      <div className="bound">
        <p>© {new Date().getFullYear()} PixelPlay · Proyecto independiente de Mojang y Microsoft.</p>
        <nav aria-label="Otros enlaces">
          <Link href="/afiliados">Afiliados</Link>
          <Link href="/windows">Launcher</Link>
          <a href={siteConfig.tienda}>Tienda</a>
          <Link href="/soporte">Soporte</Link>
          <a href={siteConfig.discord}>Discord</a>
        </nav>
      </div>
    </footer>
  );
}
