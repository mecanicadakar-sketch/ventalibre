'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { gs } from '@/lib/format';

export default function AdminApp({ plans, me }) {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [planFilter, setPlanFilter] = useState('todos');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const r = await fetch('/api/admin/users');
    if (r.status === 401 || r.status === 403) { window.location.href = '/login'; return; }
    const d = await r.json();
    setUsers(d.users || []);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function patch(id, body) {
    setMsg('');
    const r = await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) setMsg(d.message || 'No se pudo guardar.');
    await load();
  }

  const counts = useMemo(() => Object.fromEntries(Object.keys(plans).map((k) => [k, users.filter((u) => u.plan === k).length])), [users, plans]);
  const mrr = useMemo(() => users.filter((u) => u.status === 'active').reduce((a, u) => a + (plans[u.plan]?.price || 0), 0), [users, plans]);
  const term = q.trim().toLowerCase();
  const list = users.filter((u) => (planFilter === 'todos' || u.plan === planFilter) && (!term || (u.email + ' ' + (u.store_name || '') + ' ' + (u.slug || '')).toLowerCase().includes(term)));

  return (
    <>
      <header className="top gut">
        <div className="logo">V</div>
        <div className="grow"><h1>Administrador</h1><p>Clientes y planes</p></div>
        <Link className="btn sec sm" href="/panel">Mi panel</Link>
      </header>
      <main className="gut wrap" style={{ paddingBlock: 14, display: 'grid', gap: 12 }}>
        <div className="kpis">
          <div className="kpi"><span className="hint">Clientes</span><b>{users.length}</b></div>
          <div className="kpi"><span className="hint">Ingreso mensual estimado</span><b>{gs(mrr)}</b></div>
          {Object.entries(plans).map(([k, p]) => <div className="kpi" key={k}><span className="hint">Plan {p.label}</span><b>{counts[k] ?? 0}</b></div>)}
        </div>
        <input className="search" type="search" placeholder="Buscar por email, tienda o enlace" aria-label="Buscar clientes" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          {['todos', ...Object.keys(plans)].map((k) => <button key={k} className="chip" aria-pressed={planFilter === k} onClick={() => setPlanFilter(k)}>{k === 'todos' ? 'Todos' : plans[k].label}</button>)}
        </div>
        {msg && <div className="err" role="alert">{msg}</div>}
        {loading && <div className="empty">Cargando…</div>}
        {list.map((u) => {
          const limit = plans[u.plan]?.maxProducts;
          return (
            <section className="panel" key={u.id}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}>
                  <b style={{ overflowWrap: 'anywhere' }}>{u.email}</b>
                  <div className="hint">{u.store_name || 'Sin tienda'}{u.slug ? <> · <a href={`/t/${u.slug}`} target="_blank" rel="noopener">/t/{u.slug}</a></> : null}</div>
                </div>
                <span className={'pill' + (u.status === 'active' ? '' : ' off')}>{u.status === 'active' ? 'Activo' : 'Suspendido'}</span>
              </div>
              <div className="hint">{u.products} de {limit ?? '∞'} productos · {u.orders} pedidos · alta {new Date(u.created_at).toLocaleDateString('es-PY')}</div>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <label className="hint" htmlFor={'pl' + u.id}>Plan</label>
                <select id={'pl' + u.id} className="inline" value={u.plan} onChange={(e) => patch(u.id, { plan: e.target.value })}>
                  {Object.entries(plans).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
                </select>
                {u.id !== me && (
                  <button className="btn sec sm" onClick={() => patch(u.id, { status: u.status === 'active' ? 'suspended' : 'active' })}>
                    {u.status === 'active' ? 'Suspender' : 'Reactivar'}
                  </button>
                )}
              </div>
            </section>
          );
        })}
        {!loading && !list.length && <div className="empty">No hay clientes para mostrar.</div>}
      </main>
    </>
  );
}
