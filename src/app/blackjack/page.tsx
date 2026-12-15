import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Blackjack en el casino del SMP",
  description: "Cómo sentarte, confirmar una apuesta y jugar al 21 en PixelPlay. Una mano completa en imágenes y una guía en PDF.",
  openGraph: { images: ["/smp/principal.png"] },
};

const steps = [
  {
    title: "Encuentra una silla roja", image: "principal", alt: "Mesa 1 con el crupier y las sillas rojas",
    body: <>Usa <code>/warp casino</code> y busca el paño verde en <b>X 182, Y 43, Z 161</b>. Haz clic derecho en una silla libre o escribe <code>/bj jugar 1</code> a 10 bloques o menos. Hasta diez jugadores pueden compartir la mesa. Cada uno juega contra el crupier.</>,
  },
  {
    title: "Confirma con la esmeralda", image: "mano0-confirmar", alt: "Barra rápida antes del reparto, con 20 monedas seleccionadas",
    body: <>Selecciona una casilla y haz clic derecho. Antes del reparto, <kbd>2</kbd> resta 10 monedas y <kbd>3</kbd> suma 10. El mínimo es 10. La esmeralda en <kbd>4</kbd> confirma y cobra la apuesta. La primera confirmación abre una espera de 15 segundos para el resto de la mesa.</>,
  },
  {
    title: "¿Pides o te plantas?", image: "mano0-antes", alt: "J y Q suman 20 frente al 5 visible de la casa",
    body: <>Aquí tienes una J y una Q. Suman 20, así que solo un as te mejora la mano. Abre el inventario con <kbd>E</kbd> para ver las cartas. En tu turno, <kbd>7</kbd> pide y <kbd>8</kbd> te planta. Tienes 30 segundos. Si se acaba el tiempo, conservas tus puntos.</>,
  },
  {
    title: "De 20 a 50 monedas", image: "mano0-resultado", alt: "Resultado de la mano tras subir la apuesta a 50 monedas",
    body: <>Con la mano abierta, el lingote en <kbd>5</kbd> añade 10 por clic. En esta ronda partimos con 20, sumamos 10 y usamos <code>/bj subir 20</code> para llegar a 50. Cada subida se cobra al instante. Al ganar recibimos 100 en total, incluidas las 50 apostadas.</>,
  },
];

export default function Blackjack() {
  return <main className="bound reading">
    <Link className="text-link" href="/wiki">Wiki del SMP</Link>
    <h1>Blackjack en PixelPlay</h1>
    <p className="summary">Supera al crupier sin pasarte de 21. Sigue una mano completa con capturas de la mesa de prueba y monedas del juego.</p>
    <div className="actions">
      <a className="action solid" href="/guias/PixelPlay-Blackjack.pdf" download>
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden><path d="M12 2v13m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>
        Descargar guía PDF
      </a><span>4 páginas · 3,5 MB</span>
    </div>
    <div className="tutorial">
      {steps.map(({ title, image, alt, body }, i) => <section key={image}>
        <a href={`/smp/${image}.png`} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar imagen. ${alt}`}>
          <Image src={`/smp/${image}.png`} alt={alt} width={1440} height={900} sizes="(max-width: 760px) 100vw, 560px" preload={i === 0}/>
        </a>
        <div><h2>{title}</h2><p>{body}</p></div>
      </section>)}
    </div>
    <section className="answers">
      <h2>Reglas de la mesa</h2>
      <details><summary>¿Cuánto vale cada carta?</summary><p>Del 2 al 10, su número. J, Q y K valen 10. El as vale 1 u 11 según lo que más te convenga. Si llegas a 21 o te pasas, se cierra tu mano. La casa se planta con 17 o más.</p></details>
      <details><summary>¿Puedo subir varias veces?</summary><p>Sí, mientras tu mano esté abierta y tengas saldo, incluso si esperas tu turno. <code>/bj subir 20</code> suma 20, <code>/bj apuesta 50</code> fija el total en 50 si eso lo aumenta y <code>/bj subir todo</code> añade todo el saldo disponible. Una vez que confirmas, no puedes bajar la apuesta.</p></details>
      <details><summary>¿Qué pasa si empato?</summary><p>Recuperas lo apostado. Una victoria normal devuelve el doble y un blackjack natural ganador devuelve 2,5 veces la apuesta. Si te pasas de 21 pierdes la mano.</p></details>
    </section>
  </main>;
}
