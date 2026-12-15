import { modpack } from "@/lib/reopening";
import type { ReactNode } from "react";

export function PackDownload({ launcher, className, children }: {
  launcher: "modrinth" | "curseforge";
  className?: string;
  children: ReactNode;
}) {
  const name = launcher === "modrinth" ? "Modrinth" : "CurseForge";
  if (modpack.paused) {
    return <button type="button" className={className} disabled aria-label={`Descarga para ${name} pausada`}>{children}</button>;
  }
  return <a className={className} href={modpack[launcher]} download aria-label={`Descargar Lunar Universal para ${name}`}>{children}</a>;
}
