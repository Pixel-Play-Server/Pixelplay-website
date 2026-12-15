import { modpack } from "@/lib/reopening";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata = { title: "Cómo jugar en PixelPlay SMP" };

export default function ConectarJavaPage() {
  return <main className="bound reading manual">
    <p className="eyebrow">Minecraft Java · {siteConfig.java.versions}</p>
    <h1>Cómo jugar</h1>
    <p className="summary">Pixel SMP · Lunar Universal {modpack.version} es un pack experimental para PC. Elige el archivo de tu launcher. Cada descarga pesa 423 MB.</p>
    <div className="actions"><a className="action solid" href={modpack.modrinth} download>Modrinth (.mrpack)</a>
      <a className="action ip" href={modpack.curseforge} download>CurseForge (.zip)</a></div>
    <section><h2>Importa el modpack</h2>
      <p>Crea un perfil nuevo e importa el archivo sin descomprimir. Modrinth App usa <code>.mrpack</code> y CurseForge usa <code>.zip</code>. Ambos incluyen CC: Tweaked, Advanced Peripherals y la integración de Lunar.</p>
      <p>Usa Java 21 de 64 bits y asigna 6 GB de RAM al juego. Deja vacíos los argumentos Java personalizados. Comprueba que el perfil use Minecraft {siteConfig.java.versions} y NeoForge {modpack.neoForge}.</p>
      <p>El primer inicio puede tardar más de un minuto. El pack se ha probado en Linux x64. Falta comprobarlo en Windows nativo y macOS.</p>
    </section>
    <section><h2>Entra al mundo</h2>
      <p>Abre Multijugador, elige «Agregar servidor», pega <code>{siteConfig.java.host}</code> en la dirección y guarda. El puerto es el predeterminado de Java.</p>
      <p>Al entrar, escribe <code>/menu</code> o consulta la <Link href="/wiki">wiki del servidor</Link>. Si aparece un error, revisa <Link href="/soporte">Soporte</Link>.</p>
    </section>
  </main>;
}
