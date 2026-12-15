import { modpack } from "@/lib/reopening";
import { siteConfig } from "@/lib/config";
import Link from "next/link";

export const metadata = { title: "Soporte" };

export default function SoportePage() {
  return <main className="bound reading manual">
    <p className="eyebrow">Comunidad</p>
    <h1>Soporte</h1>
    <p className="summary">Para resolver un problema con el juego, incluye tu nombre de Minecraft, la versión del pack y una captura del error. Oculta cualquier dato privado.</p>
    <div className="actions"><a className="action solid" href={siteConfig.discord}>Abrir Discord</a><a className="text-link" href="mailto:support@pixelplay.gg">support@pixelplay.gg</a></div>
    <section className="answers">
      <h2>Antes de abrir un ticket</h2>
      <details><summary>El servidor no aparece en la lista</summary><p>En Multijugador, prueba «Conexión directa» con <code>{siteConfig.java.host}</code>. Si sigue sin responder, revisa los avisos de mantenimiento en Discord.</p></details>
      <details><summary>El servidor rechaza mis mods</summary><p>Importa el pack de escritorio en un perfil limpio con Minecraft Java {siteConfig.java.versions} y NeoForge {modpack.neoForge}. Comprueba los pasos de <Link href="/conectar/java">instalación</Link> antes de agregar otros mods.</p></details>
      <details><summary>¿Puedo entrar al SMP con Bedrock?</summary><p>El SMP usa mods de NeoForge y requiere Minecraft Java. Las instrucciones antiguas de Bedrock corresponden a otra modalidad.</p></details>
      <details><summary>¿Cómo reporto a un jugador?</summary><p>Abre un ticket privado en Discord con el nombre del jugador, la hora aproximada y las capturas de lo ocurrido.</p></details>
    </section>
  </main>;
}
