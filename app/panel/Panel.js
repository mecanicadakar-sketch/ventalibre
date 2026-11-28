'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { gs, opts, digits } from '@/lib/format';

async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.message || 'Ocurrió un error.'), { status: r.status, code: d.code });
  return d;
}

const hue = (id) => (Number(id) * 47) % 360;
const TABS = [['inicio', 'Inicio'], ['productos', 'Productos'], ['categorias', 'Categorías'], ['pedidos', 'Pedidos'], ['tienda', 'Mi tienda']];
const STATUS = { pendiente: 'Pendiente', entregado: 'Entregado', cancelado: 'Cancelado' };
const ACCENTS = ['#2547F5', '#0E8F5B', '#D8362B', '#6B3FD4', '#E26A00'];

function ago(t) {
  const m = Math.max(1, Math.round((Date.now() - new Date(t).getTime()) / 60000));
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  const d = Math.round(h / 24);
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`;
}

function Tile({ p }) {
  const photo = p.photos && p.photos[0];
  return (
    <span className="mini">
      {photo ? <img src={photo} alt="" /> : <div className="ph" style={{ background: `hsl(${hue(p.id)} 48% 46%)` }}>{(p.name || '?').trim().charAt(0).toUpperCase()}</div>}
    </span>
  );
}

function shrink(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, 720 / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

export default function Panel({ user, plans, supportWhatsapp }) {
  const [tab, setTab] = useState('inicio');
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [orders, setOrders] = useState([]);
  const [store, setStore] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [toast, setToast] = useState('');
  const plan = plans[user.plan] || plans.gratis;

  const notify = (m) => { setToast(m); setTimeout(() => setToast(''), 2400); };
  const load = useCallback(async () => {
    try {
      const [p, c, o, s] = await Promise.all([api('/api/products'), api('/api/categories'), api('/api/orders'), api('/api/store')]);
      setProducts(p.products.map((x) => ({ ...x, price: Number(x.price) })));
      setCats(c.categories);
      setOrders(o.orders.map((x) => ({ ...x, total: Number(x.total) })));
      setStore(s.store);
    } catch (e) {
      if (e.status === 401) window.location.href = '/login';
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const atLimit = plan.maxProducts !== null && products.length >= plan.maxProducts;

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  }

  return (
    <>
      <header className="top gut">
        <div className="logo">{(user.storeName || 'V').trim().charAt(0).toUpperCase()}</div>
        <div className="grow"><h1>{user.storeName}</h1><p>{user.email} · Plan {plan.label}</p></div>
        {user.isAdmin && <Link className="btn sec sm" href="/admin">Admin</Link>}
        <button className="btn sec sm" onClick={logout}>Salir</button>
      </header>
      <main className="gut wrap">
        <div className="tabs" role="tablist">
          {TABS.map(([k, l]) => (
            <button key={k} className="tab" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
              {l}{k === 'pedidos' && orders.some((o) => o.status === 'pendiente') ? ` (${orders.filter((o) => o.status === 'pendiente').length})` : ''}
            </button>
          ))}
        </div>
        <div className="apanel">
          {tab === 'inicio' && <Home user={user} plan={plan} products={products} orders={orders} store={store} supportWhatsapp={supportWhatsapp} notify={notify} />}
          {tab === 'productos' && (
            <>
              {atLimit && (
                <div className="notice">
                  Llegaste al límite de tu plan {plan.label} ({plan.maxProducts} productos).{' '}
                  {supportWhatsapp && <a href={`https://wa.me/${digits(supportWhatsapp)}?text=${encodeURIComponent('Hola, quiero cambiar de plan en Venta Libre App. Mi email: ' + user.email)}`} target="_blank" rel="noopener"><b>Pedir cambio de plan</b></a>}
                </div>
              )}
              <button className="btn" disabled={atLimit} onClick={() => setEditing('new')}>+ Nuevo producto</button>
              {products.map((p) => (
                <button key={p.id} className="arow" onClick={() => setEditing(p)}>
                  <Tile p={p} />
                  <span style={{ minWidth: 0 }}><b>{p.name}</b><span className="hint">{gs(p.price)}</span></span>
                  <span className={'pill' + (p.active ? '' : ' off')}>{!p.active ? 'Oculto' : p.stock !== null && p.stock <= 0 ? 'Agotado' : 'Visible'}</span>
                </button>
              ))}
              {!products.length && <div className="empty">Todavía no cargaste productos.</div>}
            </>
          )}
          {tab === 'categorias' && <Categories cats={cats} reload={load} notify={notify} />}
          {tab === 'pedidos' && <Orders orders={orders} reload={load} notify={notify} store={store} />}
          {tab === 'tienda' && store && <StoreSettings store={store} reload={load} notify={notify} />}
        </div>
      </main>

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          cats={cats}
          plan={plan}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); notify('Producto guardado'); }}
        />
      )}
      {toast && <div className="toast" role="status" style={{ bottom: 24 }}>{toast}</div>}
    </>
  );
}

function Home({ user, plan, products, orders, store, supportWhatsapp, notify }) {
  const [origin, setOrigin] = useState('');
  const [qr, setQr] = useState('');
  const url = `${origin}/t/${user.slug}`;
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => { if (origin) QRCode.toDataURL(url, { width: 240, margin: 1 }).then(setQr).catch(() => {}); }, [origin, url]);
  const pending = orders.filter((o) => o.status === 'pendiente');
  const pct = plan.maxProducts ? Math.min(100, Math.round((products.length / plan.maxProducts) * 100)) : 0;
  return (
    <>
      {store && !store.whatsapp && <div className="err">Falta tu número de WhatsApp. Cargalo en “Mi tienda” para recibir pedidos.</div>}
      <section className="panel">
        <h3>Tu tienda</h3>
        <input readOnly value={url} aria-label="Enlace de tu tienda" className="search" onFocus={(e) => e.target.select()} />
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button className="btn sec sm" onClick={async () => { try { await navigator.clipboard.writeText(url); notify('Enlace copiado'); } catch { notify('Copiá el enlace manualmente'); } }}>Copiar link</button>
          <a className="btn sm" href={`/t/${user.slug}`} target="_blank" rel="noopener">Ver mi tienda</a>
          <a className="btn wa sm" href={`https://wa.me/?text=${encodeURIComponent('Mirá mi tienda: ' + url)}`} target="_blank" rel="noopener">Compartir</a>
        </div>
        {qr && <div className="qr"><img src={qr} width="200" height="200" alt="Código QR de tu tienda" /></div>}
      </section>
      <section className="panel">
        <div className="row between"><h3>Plan {plan.label}</h3><span className="pill">{plan.price ? gs(plan.price) + ' /mes' : 'Gratis'}</span></div>
        <div className="hint">{products.length} de {plan.maxProducts ?? '∞'} productos · hasta {plan.maxPhotos} fotos por producto</div>
        {plan.maxProducts ? <div className="bar"><i style={{ width: pct + '%' }} /></div> : null}
        {supportWhatsapp && user.plan !== 'empresario' && (
          <a className="btn sec sm" style={{ justifySelf: 'start' }} href={`https://wa.me/${digits(supportWhatsapp)}?text=${encodeURIComponent('Hola, quiero cambiar de plan en Venta Libre App. Mi email: ' + user.email)}`} target="_blank" rel="noopener">Quiero cambiar de plan</a>
        )}
      </section>
      <div className="kpis">
        <div className="kpi"><span className="hint">Pedidos pendientes</span><b>{pending.length}</b></div>
        <div className="kpi"><span className="hint">Pedidos totales</span><b>{orders.length}</b></div>
      </div>
    </>
  );
}

function Categories({ cats, reload, notify }) {
  const [name, setName] = useState('');
  const run = async (fn, msg) => { try { await fn(); await reload(); msg && notify(msg); } catch (e) { notify(e.message); } };
  return (
    <>
      {cats.map((c) => (
        <div className="catrow" key={c.id}>
          <input defaultValue={c.name} aria-label="Nombre de categoría" onBlur={(e) => e.target.value.trim() && e.target.value !== c.name && run(() => api(`/api/categories/${c.id}`, { method: 'PATCH', body: { name: e.target.value } }), 'Guardado')} />
          <button className="btn danger sm" onClick={() => run(() => api(`/api/categories/${c.id}`, { method: 'DELETE' }))}>Quitar</button>
        </div>
      ))}
      <form className="catrow" onSubmit={(e) => { e.preventDefault(); if (name.trim()) run(async () => { await api('/api/categories', { method: 'POST', body: { name } }); setName(''); }); }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nueva categoría" aria-label="Nueva categoría" />
        <button className="btn sm">Agregar</button>
      </form>
    </>
  );
}

function Orders({ orders, reload, notify, store }) {
  const [filter, setFilter] = useState('todos');
  const [open, setOpen] = useState(null);
  const list = orders.filter((o) => filter === 'todos' || o.status === filter);
  const act = async (fn) => { try { await fn(); await reload(); } catch (e) { notify(e.message); } };
  return (
    <>
      <div className="row between"><span className="hint">Los pedidos de tu tienda aparecen acá.</span><button className="btn sec sm" onClick={reload}>Actualizar</button></div>
      <div className="chips">
        {['todos', 'pendiente', 'entregado', 'cancelado'].map((k) => (
          <button key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{k === 'todos' ? 'Todos' : STATUS[k] + 's'}</button>
        ))}
      </div>
      {list.map((o) => (
        <div key={o.id} style={{ display: 'grid', gap: 8 }}>
          <button className="orow" onClick={() => setOpen(open === o.id ? null : o.id)}>
            <span style={{ minWidth: 0 }}><b>{o.customer || 'Cliente'}</b><span className="hint">{o.items.map((i) => `${i.qty} x ${i.name}`).join(', ')} · {ago(o.created_at)}</span></span>
            <span style={{ textAlign: 'right' }}><b className="price">{gs(o.total)}</b><span className={'pill' + (o.status === 'pendiente' ? '' : ' off')}>{STATUS[o.status]}</span></span>
          </button>
          {open === o.id && (
            <div className="panel">
              {o.items.map((i, n) => <div className="row between" key={n}><span>{i.qty} x {i.name}{i.v ? ` (${i.v})` : ''}</span><b>{gs(i.price * i.qty)}</b></div>)}
              {o.notes && <p className="desc" style={{ margin: 0 }}>{o.notes}</p>}
              <div className="row" style={{ flexWrap: 'wrap' }}>
                {['pendiente', 'entregado', 'cancelado'].map((s) => (
                  <button key={s} className={'btn sm' + (o.status === s ? '' : ' sec')} onClick={() => act(() => api(`/api/orders/${o.id}`, { method: 'PATCH', body: { status: s } }))}>{STATUS[s]}</button>
                ))}
              </div>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                {digits(o.phone) && <a className="btn wa sm" target="_blank" rel="noopener" href={`https://wa.me/${digits(o.phone)}?text=${encodeURIComponent(`Hola ${o.customer || ''}, te escribo por tu pedido en ${store?.name || 'nuestra tienda'}.`)}`}>Responder</a>}
                <button className="btn danger sm" onClick={() => act(() => api(`/api/orders/${o.id}`, { method: 'DELETE' }))}>Eliminar</button>
              </div>
            </div>
          )}
        </div>
      ))}
      {!list.length && <div className="empty">No hay pedidos en esta lista.</div>}
    </>
  );
}

function StoreSettings({ store, reload, notify }) {
  const [s, setS] = useState(store);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setS((x) => ({ ...x, [k]: e.target.value }));
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try { await api('/api/store', { method: 'PUT', body: s }); await reload(); notify('Cambios guardados'); } catch (err) { notify(err.message); }
    setBusy(false);
  }
  return (
    <form onSubmit={save}>
      <div className="field"><label htmlFor="sn">Nombre de la tienda</label><input id="sn" value={s.name} onChange={set('name')} required minLength={2} maxLength={60} /></div>
      <div className="field"><label htmlFor="st">Descripción corta</label><input id="st" value={s.tagline} onChange={set('tagline')} maxLength={120} /></div>
      <div className="field"><label htmlFor="sw">WhatsApp para recibir pedidos</label><input id="sw" inputMode="tel" placeholder="595981123456" value={s.whatsapp} onChange={set('whatsapp')} /><span className="hint">Con código de país y sin signos. Ejemplo Paraguay: 595981123456.</span></div>
      <div className="field"><label htmlFor="sh">Horario de atención</label><input id="sh" value={s.hours} onChange={set('hours')} maxLength={120} /></div>
      <div className="field"><label>Color de la tienda</label>
        <div className="swatches">{ACCENTS.map((c) => <button type="button" key={c} className="sw" style={{ background: c }} aria-label={'Color ' + c} aria-pressed={s.accent === c} onClick={() => setS((x) => ({ ...x, accent: c }))} />)}</div>
      </div>
      <button className="btn" disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
    </form>
  );
}

function ProductForm({ product, cats, plan, onClose, onSaved }) {
  const [p, setP] = useState(() => product ? { ...product, categoryId: product.category_id || '', variantName: product.variant_name, variantOptions: product.variant_options, stock: product.stock ?? '' } : { name: '', price: 0, categoryId: '', description: '', photos: [], variantName: '', variantOptions: '', stock: '', active: true });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function addPhotos(e) {
    for (const f of [...e.target.files]) {
      if (p.photos.length >= plan.maxPhotos) { setErr(`Tu plan permite hasta ${plan.maxPhotos} fotos por producto.`); break; }
      try { const d = await shrink(f); setP((x) => ({ ...x, photos: [...x.photos, d].slice(0, plan.maxPhotos) })); } catch { setErr('No se pudo leer la imagen.'); }
    }
    e.target.value = '';
  }
  async function save() {
    setErr(''); setBusy(true);
    try {
      const body = { ...p, price: Number(p.price) || 0, stock: p.stock === '' ? null : Number(p.stock) };
      await api(product ? `/api/products/${product.id}` : '/api/products', { method: product ? 'PUT' : 'POST', body });
      onSaved();
    } catch (e) { setErr(e.message); setBusy(false); }
  }
  async function del() {
    if (!confirmDel) { setConfirmDel(true); return; }
    try { await api(`/api/products/${product.id}`, { method: 'DELETE' }); onSaved(); } catch (e) { setErr(e.message); }
  }

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet gut" role="dialog" aria-modal="true">
        <div className="grab" />
        <div className="sh-head"><h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2><button className="btn sec sm" onClick={onClose}>Cerrar</button></div>
        <div className="field"><label htmlFor="pn">Nombre</label><input id="pn" value={p.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor="pp">Precio (Gs.)</label><input id="pp" type="number" inputMode="numeric" min="0" step="1000" value={p.price} onChange={set('price')} /></div>
        <div className="field"><label htmlFor="pc">Categoría</label><select id="pc" value={p.categoryId} onChange={set('categoryId')}><option value="">Sin categoría</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="field"><label htmlFor="pd">Descripción</label><textarea id="pd" value={p.description} onChange={set('description')} /></div>
        <div className="field"><label>Fotos (hasta {plan.maxPhotos})</label>
          <div className="thumbs">{p.photos.map((x, i) => <div className="thumb" key={i}><img src={x} alt="" /><button type="button" aria-label="Quitar foto" onClick={() => setP((q) => ({ ...q, photos: q.photos.filter((_, n) => n !== i) }))}>×</button></div>)}</div>
          <input type="file" accept="image/*" multiple onChange={addPhotos} />
        </div>
        <div className="field"><label htmlFor="pv">Variante (opcional)</label><input id="pv" placeholder="Talle, Color…" value={p.variantName} onChange={set('variantName')} /></div>
        <div className="field"><label htmlFor="po">Opciones separadas por coma</label><input id="po" placeholder="S, M, L" value={p.variantOptions} onChange={set('variantOptions')} /></div>
        <div className="field"><label htmlFor="ps">Stock (vacío = sin control)</label><input id="ps" type="number" inputMode="numeric" min="0" value={p.stock} onChange={set('stock')} /></div>
        <div className="field"><label><input type="checkbox" checked={p.active} onChange={set('active')} style={{ width: 'auto', minHeight: 0 }} /> Mostrar en la tienda</label></div>
        {err && <div className="err" role="alert">{err}</div>}
        <div style={{ display: 'grid', gap: 8 }}>
          <button className="btn" disabled={busy} onClick={save}>{busy ? 'Guardando…' : 'Guardar producto'}</button>
          {product && <button className="btn danger" onClick={del}>{confirmDel ? 'Tocá otra vez para confirmar' : 'Eliminar producto'}</button>}
        </div>
      </div>
    </div>
  );
}
