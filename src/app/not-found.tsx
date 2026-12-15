import Link from "next/link";
import Trail from "./_trail/Trail";
import styles from "./_trail/trail.module.css";

export const metadata = { title: "404 · Te caíste del mapa" };

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.arcade} aria-labelledby="lost-title">
        <h1 id="lost-title">Te caíste del mapa</h1>
        <p>Esta página no existe, pero encontraste un minijuego.</p>
        <Trail />
        <Link className={styles.home} href="/">
          ← Volver al inicio
        </Link>
      </section>
    </main>
  );
}
