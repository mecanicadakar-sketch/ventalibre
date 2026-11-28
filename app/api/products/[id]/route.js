import { sql } from '@/lib/db';
import { fail, json, requireStore } from '@/lib/api';
import { cleanProduct } from '@/lib/products';

export async function PUT(req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return fail('Producto inválido.');

  const b = await req.json().catch(() => ({}));
  const p = await cleanProduct(b, user);
  if (p.error) return fail(p.error);

  const rows = await sql`
    update products set category_id = ${p.category_id}, name = ${p.name}, price = ${p.price}, description = ${p.description},
      photos = ${JSON.stringify(p.photos)}::jsonb, variant_name = ${p.variant_name}, variant_options = ${p.variant_options},
      stock = ${p.stock}, active = ${p.active}
    where id = ${id} and store_id = ${user.store_id} returning id`;
  if (!rows.length) return fail('Producto no encontrado.', 404);
  return json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { user, error } = await requireStore();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return fail('Producto inválido.');
  await sql`delete from products where id = ${id} and store_id = ${user.store_id}`;
  return json({ ok: true });
}
