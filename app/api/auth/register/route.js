import { sql } from '@/lib/db';
import { hashPassword, startSession } from '@/lib/auth';
import { fail, json, str } from '@/lib/api';
import { slugify } from '@/lib/format';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = str(b.email, 200).toLowerCase();
  const password = String(b.password || '');
  const storeName = str(b.storeName, 60);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Ingresá un email válido.');
  if (password.length < 8) return fail('La clave debe tener al menos 8 caracteres.');
  if (password.length > 200) return fail('La clave es demasiado larga.');
  if (storeName.length < 2) return fail('Ponele un nombre a tu tienda.');

  const exists = await sql`select 1 from users where email = ${email}`;
  if (exists.length) return fail('Ya hay una cuenta con ese email.', 409);

  let base = slugify(storeName) || 'tienda';
  if (base.length < 3) base = base + '-shop';
  let slug = base;
  for (let i = 2; (await sql`select 1 from stores where slug = ${slug}`).length; i++) {
    slug = `${base.slice(0, 26)}-${i}`;
  }

  const hash = await hashPassword(password);
  const [user] = await sql`insert into users (email, password_hash) values (${email}, ${hash}) returning id`;
  await sql`insert into stores (user_id, slug, name) values (${user.id}, ${slug}, ${storeName})`;
  await startSession(user.id);
  return json({ ok: true });
}
