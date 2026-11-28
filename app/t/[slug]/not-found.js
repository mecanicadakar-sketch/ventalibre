import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="auth gut">
      <h1>Tienda no encontrada</h1>
      <p className="sub">El enlace puede estar mal escrito o la tienda ya no está disponible.</p>
      <Link className="btn" href="/">Ir al inicio</Link>
    </main>
  );
}
