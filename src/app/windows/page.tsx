import Link from "next/link";

export const metadata = {
  title: "Pixel Play Launcher para Windows",
  description: "Descargas públicas del launcher y configuración del perfil de Pixel SMP.",
};

export default function WindowsLauncherPage() {
  return (
    <main className="bound reading manual">
      <p className="eyebrow">Windows · 64 bits</p>
      <h1>Pixel Play Launcher</h1>
      <p className="summary">Elige un instalador de las versiones publicadas en GitHub. Para jugar en el SMP también necesitas el modpack del servidor.</p>
      <div className="actions">
        <a className="action solid" href="https://github.com/Pixel-Play-Server/pixelplay-wails/releases">Ver descargas en GitHub</a>
        <Link className="text-link" href="/conectar/java">Cómo entrar al SMP</Link>
      </div>
      <section>
        <h2>Configura tu perfil</h2>
        <p>En la versión pública 7.0.0, el instalador de Windows se llama <code>pixelplay-launcher-amd64-installer.exe</code>. Tras instalarlo, abre Pixel Play e importa el archivo de escritorio <code>.mrpack</code> de Pixel SMP.</p>
        <p>Verifica que el perfil use Minecraft Java 1.21.1 y NeoForge 21.1.248. Si necesitas ayuda para importar el pack, visita <Link href="/soporte">Soporte</Link>.</p>
      </section>
    </main>
  );
}
