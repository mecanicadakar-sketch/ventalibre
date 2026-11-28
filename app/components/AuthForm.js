'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AuthForm({ mode }) {
  const register = mode === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch(register ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(f)),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || 'No se pudo continuar.');
      window.location.href = '/panel';
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth gut">
      <Link href="/" className="hint">← Volver al inicio</Link>
      <h1 style={{ marginTop: 14 }}>{register ? 'Creá tu catálogo' : 'Ingresar'}</h1>
      <p className="sub">{register ? 'Empezás con el plan Gratis, hasta 10 productos.' : 'Entrá a tu panel con tu email y clave.'}</p>
      <form onSubmit={submit}>
        {register && (
          <div className="field">
            <label htmlFor="storeName">Nombre de tu tienda</label>
            <input id="storeName" name="storeName" required minLength={2} maxLength={60} autoComplete="organization" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Clave</label>
          <input id="password" name="password" type="password" required minLength={register ? 8 : 1} autoComplete={register ? 'new-password' : 'current-password'} />
          {register && <span className="hint">Mínimo 8 caracteres.</span>}
        </div>
        {error && <div className="err" role="alert">{error}</div>}
        <button className="btn" disabled={busy}>{busy ? 'Un momento…' : register ? 'Crear cuenta' : 'Ingresar'}</button>
      </form>
      <p className="hint" style={{ marginTop: 16, textAlign: 'center' }}>
        {register ? <>¿Ya tenés cuenta? <Link href="/login"><b>Ingresar</b></Link></> : <>¿Todavía no tenés tienda? <Link href="/registro"><b>Crear cuenta</b></Link></>}
      </p>
    </main>
  );
}
