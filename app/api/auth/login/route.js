import { sql } from '@/lib/db';
import { checkPassword, startSession } from '@/lib/auth';
import { fail, json, str } from '@/lib/api';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = str(b.email, 200).toLowerCase();
  const password = String(b.password || '');

  const rows = await sql`select id, password_hash, status from users where email = ${email}`;
  const u = rows[0];
  // Mismo mensaje para email inexistente y clave incorrecta.
  if (!u || !(await checkPassword(password, u.password_hash))) {
    return fail('Email o clave incorrectos.', 401);
  }
  if (u.status !== 'active') return fail('Tu cuenta está suspendida. Escribinos por WhatsApp.', 403);
  await startSession(u.id);
  return json({ ok: true });
}
