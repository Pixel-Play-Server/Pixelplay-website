import Link from "next/link";

export const metadata = { title: "Wiki del SMP" };

export default function WikiPage() {
  return <main className="bound reading manual">
    <p className="eyebrow">PixelPlay SMP</p>
    <h1>Wiki del servidor</h1>
    <p className="summary">Si recién llegas, empieza por <Link href="/conectar/java">instalar el modpack y entrar al servidor</Link>. Una vez dentro, escribe <code>/menu</code> para orientarte.</p>
    <nav className="topics" aria-label="En esta página">
      <a href="#bounty">Recompensas</a><a href="#industria">Industria</a><a href="#vehiculos">Aviones y autos</a><a href="#rangos">Rangos</a><a href="#casino">Casino</a>
    </nav>
    <section id="bounty">
      <h2>Recompensas por jugador</h2>
      <p>Abre <code>/bounty</code> para ver el ranking o usa <code>/bounty nombre</code> para consultar a alguien. El precio parte en 100 monedas y puede llegar a 5.000. Cada minuto activo sin morir suma 2 monedas durante las primeras 12 horas. También cuentan tus bajas, tus muertes y la racha actual.</p>
      <p>Por ejemplo, un jugador sin bajas ni muertes que lleva media hora activo vale 160 monedas. Al morir pierde la racha y el tiempo acumulado. Si otro jugador lo derrota en PvP, el servidor paga la recompensa al ganador. Morir por una caída sin rival no genera un pago.</p>
      <p>Tras un cobro hay una espera de 10 minutos por víctima y de una hora entre la misma pareja de jugadores.</p>
    </section>
    <section id="industria">
      <h2>De la mina a la fábrica</h2>
      <p>Prueba una línea sencilla de Create. Conecta una rueda hidráulica a una prensa con ejes y engranajes. Pon un depósito debajo de la prensa y coloca un lingote de hierro para obtener una lámina. Cuando necesites procesar más material, usa cintas para llevar los lingotes a la prensa.</p>
      <p>Con Mekanism, conecta un generador a una cámara de enriquecimiento para procesar minerales. En el visor de recetas JEI, pulsa <kbd>R</kbd> sobre un objeto para ver cómo se fabrica y <kbd>U</kbd> para ver sus usos.</p>
      <p>¿Te falta material? En <code>/orders</code> puedes elegir el objeto desde el catálogo, incluidos los de mods, y publicar cuánto pagas por él.</p>
    </section>
    <section id="vehiculos">
      <h2>Aviones y autos</h2>
      <p>Hay cazas, aviones, dirigibles y autos para armar pieza por pieza. La guía muestra la receta de cada modelo, el precio de sus piezas y los controles.</p>
      <Link className="action solid" href="/vehiculos">Ver la guía de vehículos</Link>
    </section>
    <section id="rangos">
      <h2>Rangos y almacenamiento</h2>
      <p>Pixel+, Pixel++ y Pixel+++ se consiguen jugando. Mira tu tiempo activo y los beneficios del siguiente rango en <code>/rangos</code>. Con <code>/pv</code> accedes a las bóvedas personales que tengas desbloqueadas.</p>
    </section>
    <section id="casino">
      <h2>Una pausa en el casino</h2>
      <p>Con <code>/warp casino</code> llegas a las ruletas, las máquinas y las mesas de blackjack. En el paño verde puedes jugar al 21 con hasta nueve personas más.</p>
      <Link className="action solid" href="/blackjack">Ver la guía de blackjack</Link>
    </section>
  </main>;
}
