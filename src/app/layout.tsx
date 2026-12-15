import type { Metadata, Viewport } from "next";
import { Geist, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import "./smp.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/config";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700", variable: "--pixel" });
const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.pixelplay.gg"),
  title: { default: "PixelPlay SMP · Survival con mods", template: "%s · PixelPlay" },
  description: `Minecraft Java con Create, Mekanism y PvP. Conoce las alianzas, consulta las guías y entra a ${siteConfig.java.host}.`,
  openGraph: { siteName: "PixelPlay", locale: "es_CL", images: ["/smp/panorama.webp"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={pixel.variable}>
      <body className={geist.className}>
        <div className="site">
          <Nav />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
