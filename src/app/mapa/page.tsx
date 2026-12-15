import type { Metadata } from "next";
import { Surface } from "./Surface";
import styles from "./mapa.module.css";

export const metadata: Metadata = {
  title: "Mapa del survival",
  description: "Explora el relieve de Esmeralda, el mundo de Pixel SMP. Vista de la superficie sin ubicaciones de jugadores.",
};

export default function MapPage() {
  return <main className={`bound ${styles.page}`}>
    <div className={styles.heading}>
      <div>
        <p className="eyebrow">Pixel SMP · Survival</p>
        <h1>Mapa de Esmeralda</h1>
      </div>
      <p className={styles.stamp}>Vista del <time dateTime="2026-12-15">15 de diciembre de 2026</time></p>
    </div>
    <Surface />
    <div className={styles.info}>
      <ul aria-label="Leyenda">
        {Object.entries({"Bosque":"#43834a","Pradera":"#a0ce67","Agua":"#419fd0","Nieve":"#e6f1fe"}).map(([label,color]) =>
          <li key={label}><i aria-hidden style={{background:color}}/>{label}</li>)}
      </ul>
      <p>El mundo mide 30.000 × 30.000 bloques.</p>
    </div>
    <p className={styles.note}>Se muestra la superficie de la zona central explorada. Las áreas oscuras quedan fuera de esta captura. El mapa no muestra jugadores ni sigue sus movimientos.</p>
  </main>;
}
