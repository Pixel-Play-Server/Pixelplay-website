import { PackDownload } from "@/components/PackDownload";
import { modpack } from "@/lib/reopening";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata = { title: "Cómo jugar en PixelPlay SMP" };

export default function ConectarJavaPage() {
  return <main className="bound reading manual">
    <p className="eyebrow">Minecraft Java · {siteConfig.java.versions}</p>
    <h1>Cómo jugar</h1>
    <p className="summary">{modpack.paused ? "Descargas pausadas mientras corregimos un problema de conexión al servidor." : `Pixel SMP · Lunar Universal ${modpack.version} es un pack experimental para PC. Elige el archivo de tu launcher. Cada descarga pesa 784 MB.`}</p>
    <div className="actions"><PackDownload className="action solid" launcher="modrinth">Modrinth (.mrpack)</PackDownload>
      <PackDownload className="action ip" launcher="curseforge">CurseForge (.zip)</PackDownload></div>
    <section><h2>Importa el modpack</h2>
      <p>Crea un perfil nuevo e importa el archivo sin descomprimir. Modrinth App usa <code>.mrpack</code> y CurseForge usa <code>.zip</code>. Ambos incluyen aviones, autos, muebles, teles, radios, cámara de fotos, animales nuevos, armas, Iron&apos;s Spells, Jade 15.11.0, CC: Tweaked, Advanced Peripherals y la integración de Lunar. Apunta a un bloque o una criatura para ver su información con Jade.</p>
      <p>Usa Java 21 de 64 bits y asigna 6 GB de RAM al juego. Deja vacíos los argumentos Java personalizados. Comprueba que el perfil use Minecraft {siteConfig.java.versions} y NeoForge {modpack.neoForge}.</p>
      <p>El primer inicio puede tardar más de un minuto. El pack se ha probado en Linux x64. Falta comprobarlo en Windows nativo y macOS.</p>
    </section>
    <section><h2>Entra al mundo</h2>
      <p>Abre Multijugador y elige «Pixel Play SMP». Si falla, prueba «Pixel Play SMP · Playit». También puedes agregar el servidor manualmente con la dirección <code>{siteConfig.java.host}</code>.</p>
      <p>Al entrar, escribe <code>/menu</code> o consulta la <Link href="/wiki">wiki del servidor</Link>. Si aparece un error, revisa <Link href="/soporte">Soporte</Link>.</p>
    </section>
  </main>;
}
