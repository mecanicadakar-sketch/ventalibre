'use client';
import { useEffect, useMemo, useState } from 'react';
import { gs, opts, digits } from '@/lib/format';

const hue = (id) => (Number(id) * 47) % 360;
const outOf = (p) => p.stock !== null && p.stock !== undefined && Number(p.stock) <= 0;
const maxQty = (p) => (p.stock === null || p.stock === undefined ? 99 : Math.max(1, Number(p.stock)));

function Tile({ p, className = '' }) {
  const photo = p.photos && p.photos[0];
  if (photo) return <img className={className || 'pic'} src={photo} alt="" loading="lazy" />;
  return (
    <div className={'ph ' + className} style={{ background: `hsl(${hue(p.id)} 48% 46%)` }}>
      {(p.name || '?').trim().charAt(0).toUpperCase()}
    </div>
  );
}

export default function Storefront({ store, products, categories }) {
  const key = 'vl-cart-' + store.slug;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [cart, setCart] = useState([]);
  const [sheet, setSheet] = useState(null); // {type:'product', id} | {type:'cart'}
  const [toast, setToast] = useState('');

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
  }, [key]);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(cart)); } catch {}
  }, [cart, key]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const lines = cart.filter((l) => byId.has(l.pid));
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const total = lines.reduce((a, l) => a + byId.get(l.pid).price * l.qty, 0);

  const shownCats = categories.filter((c) => products.some((p) => p.categoryId === c.id));
  const term = q.trim().toLowerCase();
  const list = products.filter(
    (p) => (cat === 'all' || p.categoryId === cat) && (!term || (p.name + ' ' + p.description).toLowerCase().includes(term))
  );

  const add = (p, v, qty) => {
    setCart((c) => {
      const ex = c.find((l) => l.pid === p.id && l.v === v);
      if (ex) return c.map((l) => (l === ex ? { ...l, qty: Math.min(maxQty(p), l.qty + qty) } : l));
      return [...c, { pid: p.id, v, qty }];
    });
    setSheet(null);
    setToast('Agregado al pedido');
  };

  return (
    <div style={{ '--accent': store.accent, '--accent-soft': `color-mix(in srgb, ${store.accent} 14%, var(--surface))` }}>
      <header className="top gut">
        <div className="logo">{(store.name || 'V').trim().charAt(0).toUpperCase()}</div>
        <div className="grow">
          <h1 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{store.name}</h1>
          {store.tagline && <p>{store.tagline}</p>}
        </div>
      </header>

      <main className="main gut wrap">
        {store.hours && <div className="hours">🕘 {store.hours}</div>}
        <input className="search" type="search" placeholder="Buscar productos" aria-label="Buscar productos" value={q} onChange={(e) => setQ(e.target.value)} />
        {shownCats.length > 0 && (
          <div className="chips">
            <button className="chip" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>Todo</button>
            {shownCats.map((c) => (
              <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>
            ))}
          </div>
        )}
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <button key={p.id} className="card" onClick={() => setSheet({ type: 'product', id: p.id })}>
                {outOf(p) && <span className="badge">Agotado</span>}
                <Tile p={p} />
                <div className="info"><span className="nm">{p.name}</span><span className="price">{gs(p.price)}</span></div>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty">No hay productos para mostrar.</div>
        )}
      </main>

      {count > 0 && (
        <div className="cartbar gut" style={{ display: 'flex', justifyContent: 'center' }}>
          <button onClick={() => setSheet({ type: 'cart' })}><span>Ver pedido ({count})</span><span>{gs(total)}</span></button>
        </div>
      )}

      {sheet && (
        <div className="scrim" onClick={(e) => e.target === e.currentTarget && setSheet(null)}>
          <div className="sheet gut" role="dialog" aria-modal="true">
            <div className="grab" />
            {sheet.type === 'product' && <ProductSheet p={byId.get(sheet.id)} onAdd={add} />}
            {sheet.type === 'cart' && (
              <CartSheet store={store} lines={lines} byId={byId} total={total} setCart={setCart} onEmpty={() => setSheet(null)} />
            )}
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function ProductSheet({ p, onAdd }) {
  const vs = opts(p.variantOptions);
  const [v, setV] = useState(vs[0] || '');
  const [qty, setQty] = useState(1);
  const out = outOf(p);
  return (
    <>
      <div className="gal">
        {p.photos && p.photos.length ? p.photos.map((x, i) => <img key={i} src={x} alt="" />) : <Tile p={p} />}
      </div>
      <h2>{p.name}</h2>
      <div className="price" style={{ fontSize: 22, marginTop: 6 }}>{gs(p.price)}</div>
      {p.description && <p className="desc">{p.description}</p>}
      {vs.length > 0 && (
        <div className="field">
          <label htmlFor="vsel">{p.variantName || 'Opción'}</label>
          <select id="vsel" value={v} onChange={(e) => setV(e.target.value)}>{vs.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      )}
      <div className="row between" style={{ marginBottom: 12 }}>
        <span className="stepper">
          <button aria-label="Menos" onClick={() => setQty((n) => Math.max(1, n - 1))}>−</button>
          <span>{qty}</span>
          <button aria-label="Más" onClick={() => setQty((n) => Math.min(maxQty(p), n + 1))}>+</button>
        </span>
        {p.stock !== null && !out && <span className="hint">Stock: {Number(p.stock)}</span>}
      </div>
      <button className="btn" disabled={out} onClick={() => onAdd(p, v, qty)}>{out ? 'Agotado' : 'Agregar al pedido'}</button>
    </>
  );
}

function CartSheet({ store, lines, byId, total, setCart, onEmpty }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const noWa = !digits(store.whatsapp);

  const change = (i, d) =>
    setCart((c) => {
      const l = lines[i];
      const next = c.map((x) => (x.pid === l.pid && x.v === l.v ? { ...x, qty: Math.min(maxQty(byId.get(l.pid)), x.qty + d) } : x)).filter((x) => x.qty > 0);
      if (!next.length) onEmpty();
      return next;
    });

  const message = () => {
    const rows = lines.map((l) => {
      const p = byId.get(l.pid);
      return `• ${l.qty} x ${p.name}${l.v ? ` (${l.v})` : ''} — ${gs(p.price * l.qty)}`;
    });
    let m = `Hola, quiero hacer este pedido en ${store.name}:\n\n${rows.join('\n')}\n\nTotal: ${gs(total)}`;
    if (name.trim()) m += `\nNombre: ${name.trim()}`;
    if (notes.trim()) m += `\nNotas: ${notes.trim()}`;
    return m;
  };

  const send = () => {
    // Se registra el pedido en el panel del vendedor y se abre WhatsApp.
    fetch(`/api/public/${store.slug}/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ customer: name, phone, notes, items: lines.map((l) => ({ pid: l.pid, qty: l.qty, v: l.v })) }),
    }).catch(() => {});
    window.open(`https://wa.me/${digits(store.whatsapp)}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
  };

  return (
    <>
      <div className="sh-head">
        <h2>Tu pedido</h2>
        <button className="btn sec sm" onClick={() => { setCart([]); onEmpty(); }}>Vaciar</button>
      </div>
      {lines.map((l, i) => {
        const p = byId.get(l.pid);
        return (
          <div className="line" key={l.pid + '|' + l.v}>
            <span className="mini"><Tile p={p} /></span>
            <div className="t"><b>{p.name}</b><small>{l.v ? l.v + ' · ' : ''}{gs(p.price)}</small></div>
            <span className="stepper">
              <button aria-label="Menos" onClick={() => change(i, -1)}>−</button>
              <span>{l.qty}</span>
              <button aria-label="Más" onClick={() => change(i, 1)}>+</button>
            </span>
          </div>
        );
      })}
      <div className="total"><span>Total</span><span>{gs(total)}</span></div>
      <div className="field"><label htmlFor="cn">Tu nombre</label><input id="cn" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: María" /></div>
      <div className="field"><label htmlFor="cp">Tu WhatsApp (opcional)</label><input id="cp" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="595981123456" /></div>
      <div className="field"><label htmlFor="cx">Notas para el vendedor</label><textarea id="cx" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dirección, horario de entrega, etc." /></div>
      {noWa && <div className="err">Esta tienda todavía no configuró su número de WhatsApp.</div>}
      <button className="btn wa" disabled={noWa} onClick={send}>Enviar pedido por WhatsApp</button>
    </>
  );
}
