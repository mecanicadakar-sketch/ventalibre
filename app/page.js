import Link from 'next/link';
import { PLANS } from '@/lib/plans';
import { gs } from '@/lib/format';

const features = {
  gratis: ['Hasta 10 productos', '3 fotos por producto', 'Pedidos por WhatsApp', 'Variantes y control de stock', 'Código QR de tu tienda'],
  emprendedor: ['Hasta 100 productos', '10 fotos por producto', 'Pedidos por WhatsApp', 'Variantes y control de stock', 'Código QR de tu tienda'],
  empresario: ['Productos ilimitados', '30 fotos por producto', 'Pedidos por WhatsApp', 'Variantes y control de stock', 'Código QR de tu tienda'],
};

export default function Home() {
  return (
    <>
      <header className="top gut">
        <div className="logo">V</div>
        <div className="grow"><h1>Venta Libre</h1></div>
        <Link className="btn sec sm" href="/login">Ingresar</Link>
      </header>
      <main className="gut wrap">
        <section className="hero">
          <h1>Tu tienda online en minutos</h1>
          <p>Cargá tus productos, compartí el link y recibí los pedidos directo en tu WhatsApp. Sin programar y sin PDFs.</p>
          <div className="actions">
            <Link className="btn" href="/registro">Crear mi catálogo gratis</Link>
            <a className="btn sec" href="#planes">Ver planes</a>
          </div>
        </section>

        <section className="steps" aria-label="Cómo funciona">
          <div><h3>Creá tu cuenta</h3><span className="hint">Con tu email y una clave. Tu tienda queda lista al instante.</span></div>
          <div><h3>Agregá tus productos</h3><span className="hint">Fotos, precios, variantes y stock desde el celular.</span></div>
          <div><h3>Compartí tu link</h3><span className="hint">Tus clientes arman el pedido y te llega por WhatsApp.</span></div>
        </section>

        <section id="planes">
          <h2 style={{ fontSize: 28 }}>Planes</h2>
          <div className="plans">
            {Object.entries(PLANS).map(([k, p]) => (
              <div key={k} className={'plan' + (k === 'emprendedor' ? ' pop' : '')}>
                {k === 'emprendedor' && <span className="pill" style={{ justifySelf: 'start' }}>Más popular</span>}
                <h3>{p.label}</h3>
                <div className="big">{p.price ? gs(p.price) : 'Gratis'}{p.price ? <span className="hint"> /mes</span> : null}</div>
                <ul>{features[k].map((f) => <li key={f}>{f}</li>)}</ul>
                <Link className={'btn' + (k === 'emprendedor' ? '' : ' sec')} href="/registro">Empezar</Link>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="foot gut">Venta Libre App</footer>
    </>
  );
}
