import { siteConfig } from "./config";

export const homeTitle = "Pixel Play SMP | Minecraft con mods";
export const homeDescription = `¿Helkovich o Los Randoms? Arma tu base, construye aeronaves y defiende a tu alianza. Descarga el modpack y entra a ${siteConfig.java.host}.`;
export const socialImage = {
  url: "https://www.pixelplay.gg/smp/pixelplay-smp-v1.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Pixel Play SMP con Joacoorandom y NewMantella9800 al atardecer",
};
export const socialPreview = {
  type: "website" as const,
  siteName: "Pixel Play",
  locale: "es_CL",
  images: [socialImage],
};
