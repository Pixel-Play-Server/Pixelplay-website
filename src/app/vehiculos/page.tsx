import Image from "next/image";
import Link from "next/link";
import datos from "@/lib/vehiculos.json";
import "./vehiculos.css";

export const metadata = {
  title: "Aviones y autos",
  description: "Recetas, piezas y controles de todos los aviones y autos de PixelPlay SMP.",
};

type Receta = { n: number; mesa?: (string | null)[]; taller?: string[] };
const iconos = datos.iconos as Record<string, number>;
const nombres = datos.nombres as Record<string, string>;
const recetas = datos.recetas as Record<string, Receta>;
const precios = datos.precios as Record<string, { n: number; precio: number }>;
const stats = datos.stats as Record<string, Record<string, number>>;
const plata = (n: number) => `$${n.toLocaleString("es-CL")}`;
const nombre = (id: string) => nombres[id] ?? id;

const IA = "immersive_aircraft:";
const MF = "f15c_immersive_aircraft:";
const AUTO = "automobility:";
const chasis = (id: string) => `${AUTO}automobile_frame@${id}`;

const clasicos: [string, string][] = [
  ["biplane", "Rápido y confiable. Necesita una pista larga."],
  ["gyrodyne", "No lleva motor ni combustible: lo mueves con tu propia fuerza. Dale un buen empujón y despega."],
  ["quadrocopter", "Sube y baja en vertical. Ideal para construir en altura."],
  ["bamboo_hopper", "Tiene tres asientos y flotadores para aterrizar en el agua."],
  ["airship", "Lento, pero muy fácil de manejar."],
  ["cargo_airship", "Lento y gasta mucho combustible, a cambio de mucho espacio para carga."],
  ["warship", "Una fortaleza voladora: lenta y muy armada."],
];
const cazas = ["f14", "f15c", "f16", "fa18e", "f35", "jas39", "typhoon", "mig29", "su35"];
const colores = ["white", "light_gray", "gray", "black", "brown", "red", "orange", "yellow", "lime", "green", "cyan", "light_blue", "blue", "purple", "magenta", "pink"];
const chasisUnicos = [
  "wooden_motorcar", "copper_motorcar", "steel_motorcar", "golden_motorcar", "bejeweled_motorcar",
  "red_tractor", "yellow_tractor", "green_tractor", "blue_tractor",
  "amethyst_rickshaw", "quartz_rickshaw", "prismarine_rickshaw", "echo_rickshaw",
  "shopping_cart", "pineapple",
];
const con = (parte: string) => Object.keys(recetas).filter((id) => id.startsWith(AUTO + parte));

function Icono({ id }: { id: string }) {
  const i = iconos[id];
  if (i === undefined) return <span className="v-icono" title={nombre(id)} />;
  return <span className="v-icono" role="img" aria-label={nombre(id)} title={nombre(id)}
    style={{ backgroundPosition: `${((i % 16) / 15) * 100}% ${(Math.floor(i / 16) / 12) * 100}%` }} />;
}

function contar(lista: (string | null)[]) {
  const total = new Map<string, number>();
  for (const id of lista) if (id) total.set(id, (total.get(id) ?? 0) + 1);
  return [...total];
}

function Materiales({ lista }: { lista: (string | null)[] }) {
  return <ul className="v-materiales">{contar(lista).map(([id, n]) => <li key={id}><Icono id={id} /><span>{n} × {nombre(id)}</span></li>)}</ul>;
}

function RecetaVista({ id }: { id: string }) {
  const r = recetas[id];
  if (!r) return null;
  if (r.taller) return <Materiales lista={r.taller} />;
  return <div className="v-receta">
    <div className="v-mesa" aria-hidden="true">{r.mesa!.map((m, i) => <span className="v-casilla" key={i}>{m && <Icono id={m} />}</span>)}</div>
    <Materiales lista={r.mesa!} />
  </div>;
}

function Precio({ id }: { id: string }) {
  const p = precios[id];
  return p ? <span className="v-precio">{plata(p.precio)}{p.n > 1 && ` por ${p.n}`}</span> : null;
}

function Avion({ id, texto }: { id: string; texto?: string }) {
  const piezas = contar(recetas[id]?.mesa ?? []).filter(([m]) => precios[m]);
  const total = piezas.reduce((s, [m, n]) => s + (precios[m].precio / precios[m].n) * n, 0);
  const completo = contar(recetas[id]?.mesa ?? []).every(([m]) => precios[m]);
  return <article className="v-ficha" id={id.split(":")[1]}>
    <Image src={`/smp/vehiculos/${id.split(":")[1]}.webp`} width={720} height={480} sizes="(max-width: 760px) 90vw, 380px" alt={nombre(id)} />
    <div>
      <h3>{nombre(id)}</h3>
      {texto && <p>{texto}</p>}
      <RecetaVista id={id} />
      {total > 0 && <p className="v-nota">{completo ? "Todas las piezas" : "Las piezas que vende la tienda"}: {plata(Math.round(total))}</p>}
    </div>
  </article>;
}

function Lista({ ids, extra }: { ids: string[]; extra?: (id: string) => string | null }) {
  return <div className="v-lista">{ids.map((id) => <details key={id}>
    <summary><Icono id={id} /><span className="v-titulo">{nombre(id)}{extra?.(id) && <small>{extra(id)}</small>}</span><Precio id={id} /></summary>
    <RecetaVista id={id} />
  </details>)}</div>;
}

export default function Vehiculos() {
  const piezas = Object.keys(recetas).filter((id) => (id.startsWith(IA) || id.startsWith(MF)) && !clasicos.some(([c]) => IA + c === id) && !cazas.some((c) => MF + c === id));
  const otros = [...con("front_attachment"), ...con("rear_attachment")];
  const pista = ["dash_panel", "launch_gel", "slope", "steep_slope", "autopilot_sign", "crowbar"].map((x) => AUTO + x).filter((id) => recetas[id]);
  return <main className="bound reading manual vehiculos">
    <p className="eyebrow">PixelPlay SMP</p>
    <h1>Aviones y autos</h1>
    <p className="summary">Cómo fabricar cada modelo, cuánto cuestan sus piezas y cómo manejarlo. Necesitas el <Link href="/conectar/java">modpack actualizado</Link>.</p>
    <nav className="topics" aria-label="En esta página">
      <a href="#comprar">Comprar piezas</a><a href="#aviones">Aviones</a><a href="#cazas">Cazas</a><a href="#piezas">Piezas de avión</a><a href="#volar">Cómo volar</a><a href="#armar">Armar un auto</a><a href="#chasis">Chasis</a><a href="#motores">Motores</a><a href="#ruedas">Ruedas</a><a href="#accesorios">Accesorios</a>
    </nav>

    <section id="comprar">
      <h2>Fabricar o comprar</h2>
      <p>Puedes fabricar todo tú mismo o comprar las piezas dentro del juego. <code>/shop aviones</code> abre las piezas de avión y el combustible. <code>/shop autos</code> abre chasis, motores, ruedas y accesorios. Los aviones completos no se venden: se arman en la mesa de trabajo.</p>
      <p>Los precios de esta página son los de la tienda del servidor, en monedas del juego.</p>
    </section>

    <section id="aviones">
      <h2>Aviones y dirigibles</h2>
      <p>Coloca las piezas en una mesa de trabajo tal como aparecen en la cuadrícula.</p>
      {clasicos.map(([id, t]) => <Avion key={id} id={IA + id} texto={t} />)}
    </section>

    <section id="cazas">
      <h2>Cazas</h2>
      <p>Usan combustible y necesitan una pista larga y despejada. Ninguno despega en vertical, tampoco el F-35.</p>
      {cazas.map((id) => <Avion key={id} id={MF + id} />)}
    </section>

    <section id="piezas">
      <h2>Piezas de avión</h2>
      <p>Abre una pieza para ver su receta. Las mejoras y armas van en el inventario del avión.</p>
      <Lista ids={piezas} />
    </section>

    <section id="volar">
      <h2>Cómo volar</h2>
      <ol className="v-pasos">
        <li>Pon el avión en el suelo, apuntando hacia la pista, y súbete con clic derecho.</li>
        <li>Pulsa <kbd>E</kbd> y deja el combustible en la casilla del quemador. Sirve cualquier combustible de horno, como el carbón, los bloques de carbón o un cubo de lava.</li>
        <li>Mantén <kbd>Espacio</kbd> para acelerar. Cuando tengas velocidad, mantén <kbd>S</kbd> para subir.</li>
        <li>En el aire, <kbd>W</kbd> baja la nariz, <kbd>A</kbd> y <kbd>D</kbd> giran, y <kbd>Shift</kbd> reduce la potencia.</li>
        <li>Para aterrizar, baja la potencia con tiempo y toca la pista casi horizontal.</li>
      </ol>
      <p>Con cohetes en su casilla, <kbd>B</kbd> da un impulso extra. Para saltar del avión en pleno vuelo, pulsa <kbd>R</kbd> dos veces.</p>
      <p><b>Tren de aterrizaje de los cazas:</b> su tecla original, <kbd>H</kbd>, choca con otro mod. Ve a Opciones, Controles, busca “Modern Fighters” y asigna otra a “Toggle Landing Gear”. La <kbd>I</kbd> está libre.</p>
      <p>Las bombas y misiles no rompen bloques.</p>
    </section>

    <section id="armar">
      <h2>Armar un auto</h2>
      <p>Todo auto lleva un chasis, un motor y cuatro ruedas. Se unen sobre un ensamblador, y las piezas se fabrican en la mesa de mecánico.</p>
      <Lista ids={[AUTO + "auto_mechanic_table", AUTO + "automobile_assembler"]} />
      <ol className="v-pasos">
        <li>En la mesa de mecánico, deja los materiales en sus casillas y elige la pieza.</li>
        <li>Coloca el ensamblador en el suelo y haz clic derecho con el chasis.</li>
        <li>Haz clic derecho con el motor y después con las cuatro ruedas. El auto aparece encima.</li>
        <li>Si quieres un accesorio, haz clic derecho con él sobre el auto terminado.</li>
        <li>Súbete con clic derecho.</li>
      </ol>
      <p><kbd>W</kbd> acelera, <kbd>S</kbd> frena, <kbd>A</kbd> y <kbd>D</kbd> giran. <kbd>Espacio</kbd> derrapa, <kbd>Ctrl</kbd> toca la bocina y <kbd>Shift</kbd> te baja. Con la barreta desarmas el auto y recuperas las piezas.</p>
    </section>

    <section id="chasis">
      <h2>Chasis</h2>
      <p>El chasis define la forma del auto. Puedes combinar cualquiera con el motor y las ruedas que quieras.</p>
      <article className="v-ficha">
        <Image src="/smp/vehiculos/standard_red.webp" width={720} height={480} sizes="(max-width: 760px) 90vw, 380px" alt="Auto con chasis estándar rojo" />
        <div>
          <h3>Chasis estándar</h3>
          <p>Existe en 16 colores. La receta es la misma: solo cambia el tinte. Esta es la del rojo.</p>
          <RecetaVista id={chasis("standard_red")} />
          <p className="v-colores">{colores.map((c) => <Icono key={c} id={chasis(`standard_${c}`)} />)}</p>
          <Precio id={chasis("standard_red")} />
        </div>
      </article>
      {chasisUnicos.map((c) => <article className="v-ficha" key={c}>
        <Image src={`/smp/vehiculos/${c}.webp`} width={720} height={480} sizes="(max-width: 760px) 90vw, 380px" alt={nombre(chasis(c))} />
        <div><h3>{nombre(chasis(c))}</h3><RecetaVista id={chasis(c)} /><Precio id={chasis(c)} /></div>
      </article>)}
    </section>

    <section id="motores">
      <h2>Motores</h2>
      <p>La velocidad es el tope que alcanza. La fuerza ayuda a acelerar y a subir pendientes.</p>
      <Lista ids={con("automobile_engine").sort((a, b) => (stats[a]?.speed ?? 0) - (stats[b]?.speed ?? 0) || (stats[a]?.torque ?? 0) - (stats[b]?.torque ?? 0))} extra={(id) => stats[id] ? `Velocidad ${stats[id].speed.toLocaleString("es-CL")} · Fuerza ${stats[id].torque.toLocaleString("es-CL")}` : null} />
    </section>

    <section id="ruedas">
      <h2>Ruedas</h2>
      <p>Necesitas cuatro iguales. Más agarre significa menos derrape.</p>
      <Lista ids={con("automobile_wheel").sort((a, b) => (stats[a]?.grip ?? 0) - (stats[b]?.grip ?? 0))} extra={(id) => stats[id]?.grip !== undefined ? `Agarre ${stats[id].grip.toLocaleString("es-CL")}` : null} />
    </section>

    <section id="accesorios">
      <h2>Accesorios</h2>
      <p>Los delanteros y traseros se ponen sobre el auto terminado. Para abrir un cofre trasero, usa <kbd>Shift</kbd> y clic derecho.</p>
      <Lista ids={otros} />
      {pista.length > 0 && <><h3 className="v-sub">Pistas y herramientas</h3><Lista ids={pista} /></>}
    </section>

    <section id="creditos">
      <h2>Créditos</h2>
      <p>Los vehículos vienen de Immersive Aircraft (GPL-3.0), Modern Fighters (código MIT) y Automobility (MIT). El modelo del F-16 es de bohmerang (CC BY-NC-SA 4.0) y el del MiG-29 es de Uxman (CC BY 4.0). Las fotos se tomaron dentro del juego.</p>
    </section>
  </main>;
}
