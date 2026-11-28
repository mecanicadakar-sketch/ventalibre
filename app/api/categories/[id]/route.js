import { sql } from '@/lib/db';
import { fail, json, requireStore, str } from '@/lib/api';

export async function PATCH(req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));
  const name = str(b.name, 60);
  if (!Number.isInteger(id) || !name) return fail('Datos inválidos.');
  await sql`update categories set name = ${name} where id = ${id} and store_id = ${user.store_id}`;
  return json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return fail('Categoría inválida.');
  await sql`delete from categories where id = ${id} and store_id = ${user.store_id}`;
  return json({ ok: true });
}
