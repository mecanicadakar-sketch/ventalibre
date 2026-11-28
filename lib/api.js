import { NextResponse } from 'next/server';
import { currentUser } from './auth';

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400, extra = {}) => json({ message, ...extra }, status);

export const str = (v, max) => String(v ?? '').trim().slice(0, max);

// Usuario con tienda, o una respuesta de error lista para devolver.
export async function requireStore() {
  const u = await currentUser();
  if (!u || !u.store_id) return { error: fail('Iniciá sesión para continuar.', 401) };
  return { user: u };
}

export async function requireAdmin() {
  const u = await currentUser();
  if (!u || !u.isAdmin) return { error: fail('No autorizado.', 403) };
  return { user: u };
}
