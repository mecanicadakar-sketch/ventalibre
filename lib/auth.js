import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { sql } from './db';

const COOKIE = 'vl_session';
const key = () => {
  const s = process.env.JWT_SECRET || '';
  if (s.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  return new TextEncoder().encode(s);
};

export const hashPassword = (p) => bcrypt.hash(p, 10);
export const checkPassword = (p, hash) => bcrypt.compare(p, hash);

export const isAdminEmail = (email) =>
  (process.env.ADMIN_EMAILS || '')
    .toLowerCase()
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(String(email || '').toLowerCase());

export async function startSession(userId) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(key());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function endSession() {
  cookies().delete(COOKIE);
}

// Devuelve el usuario de la sesión (con su tienda) o null.
export async function currentUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const rows = await sql`
      select u.id, u.email, u.plan, u.status, s.id as store_id, s.slug, s.name as store_name
      from users u left join stores s on s.user_id = u.id
      where u.id = ${payload.uid}`;
    const u = rows[0];
    if (!u || u.status !== 'active') return null;
    return { ...u, isAdmin: isAdminEmail(u.email) };
  } catch {
    return null;
  }
}
