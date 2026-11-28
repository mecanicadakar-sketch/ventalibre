import { sql } from '@/lib/db';
import { fail, json, requireStore } from '@/lib/api';

export async function PATCH(req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(id) || !['pendiente', 'entregado', 'cancelado'].includes(b.status)) return fail('Datos inválidos.');
  await sql`update orders set status = ${b.status} where id = ${id} and store_id = ${user.store_id}`;
  return json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return fail('Pedido inválido.');
  await sql`delete from orders where id = ${id} and store_id = ${user.store_id}`;
  return json({ ok: true });
}
