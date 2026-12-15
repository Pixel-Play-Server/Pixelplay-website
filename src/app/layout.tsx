import type { Metadata, Viewport } from "next";
import { Geist, Pixelify_Sans } from "next/font/google";
import "./globals.css";
import "./smp.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { homeDescription, homeTitle, socialImage, socialPreview } from "@/lib/social";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700", variable: "--pixel" });
const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.pixelplay.gg"),
  title: { default: homeTitle, template: "%s · Pixel Play" },
  description: homeDescription,
  openGraph: socialPreview,
  twitter: { card: "summary_large_image", images: [socialImage] },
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
