import { sql } from '@/lib/db';
import { fail, json, requireStore, str } from '@/lib/api';

export async function GET() {
  const { user, error } = await requireStore();
  if (error) return error;
  const rows = await sql`select id, name from categories where store_id = ${user.store_id} order by id`;
  return json({ categories: rows });
}

export async function POST(req) {
  const { user, error } = await requireStore();
  if (error) return error;
  const b = await req.json().catch(() => ({}));
  const name = str(b.name, 60);
  if (!name) return fail('Poné un nombre a la categoría.');
  const [{ c }] = await sql`select count(*)::int as c from categories where store_id = ${user.store_id}`;
  if (c >= 50) return fail('Llegaste al máximo de 50 categorías.', 403);
  const [row] = await sql`insert into categories (store_id, name) values (${user.store_id}, ${name}) returning id`;
  return json({ id: row.id }, 201);
}
