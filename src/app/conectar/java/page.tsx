import { modpack } from "@/lib/reopening";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export const metadata = { title: "Cómo jugar en PixelPlay SMP" };

export default function ConectarJavaPage() {
  return <main className="bound reading manual">
    <p className="eyebrow">Minecraft Java · {siteConfig.java.versions}</p>
    <h1>Cómo jugar</h1>
    <p className="summary">Necesitas Minecraft Java, Java 21 y el modpack de Pixel SMP. En PC recomendamos asignar 4 GB de memoria al juego.</p>
    <div className="actions"><a className="action solid" href={modpack.modrinth} download>Modrinth (.mrpack)</a>
      <a className="action ip" href={modpack.curseforge} download>CurseForge (.zip)</a></div>
    <section><h2>Importa el modpack</h2>
      <p>Descarga uno de los dos archivos de Pixel SMP {modpack.version} para PC. En Modrinth App, crea una instancia y elige importar desde un archivo <code>.mrpack</code>. En CurseForge, importa el <code>.zip</code> correspondiente sin descomprimirlo.</p>
      <p>Abre el perfil de Pixel SMP. Comprueba que use NeoForge 21.1.248 y Minecraft {siteConfig.java.versions}. Conserva los mods del pack para que coincidan con los que admite el servidor.</p>
    </section>
    <section><h2>Entra al mundo</h2>
      <p>Abre Multijugador y busca Pixel SMP. Si no aparece, elige «Agregar servidor», pega <code>{siteConfig.java.host}</code> en la dirección y guarda. El puerto es el predeterminado de Java.</p>
      <p>Al entrar, escribe <code>/menu</code> o consulta la <Link href="/wiki">wiki del servidor</Link>. Si aparece un error, revisa <Link href="/soporte">Soporte</Link>.</p>
    </section>
  </main>;
}
