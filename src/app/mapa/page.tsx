import type { Metadata } from "next";
import { Surface } from "./Surface";
import styles from "./mapa.module.css";

export const metadata: Metadata = {
  title: "Mapa de Pixel Play",
  description: "Explora los biomas y las construcciones del survival dentro del borde de Pixel Play.",
};

export default function MapPage() {
  return <main className={`bound ${styles.page}`}>
    <Surface />
    <div className={styles.info}>
      <ul aria-label="Leyenda">
        {Object.entries({"Bosque":"#43834a","Pradera":"#a0ce67","Agua":"#419fd0","Nieve":"#e6f1fe","Desierto":"#eed093"}).map(([label,color]) =>
          <li key={label}><i aria-hidden style={{background:color}}/>{label}</li>)}
      </ul>
      <p>Borde de −15.000 a +15.000 en X y Z</p>
    </div>
    <p className={styles.note}>Las construcciones aparecen después de que el servidor guarda los cambios. En zonas sin explorar, el relieve es aproximado. No se muestran jugadores.</p>
  </main>;
}
