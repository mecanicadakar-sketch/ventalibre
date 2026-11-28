import { sql } from '@/lib/db';
import { fail, json, str } from '@/lib/api';
import { digits } from '@/lib/format';

// Registra el pedido de un cliente de la tienda. Los precios se toman de la base, nunca del navegador.
export async function POST(req, { params }) {
  const b = await req.json().catch(() => ({}));
  const rows = await sql`
    select s.id from stores s join users u on u.id = s.user_id
    where s.slug = ${params.slug} and u.status = 'active'`;
  const store = rows[0];
  if (!store) return fail('Tienda no encontrada.', 404);

  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 50);
  const ids = items.map((i) => Number(i.pid)).filter((n) => Number.isInteger(n));
  if (!ids.length) return fail('El pedido está vacío.');

  const prods = await sql`
    select id, name, price from products
    where store_id = ${store.id} and active = true and id = any(${ids}::int[])`;
  const byId = new Map(prods.map((p) => [p.id, p]));

  const lines = [];
  for (const i of items) {
    const p = byId.get(Number(i.pid));
    const qty = Math.min(99, Math.max(1, Math.round(Number(i.qty)) || 1));
    if (p) lines.push({ pid: p.id, name: p.name, price: Number(p.price), qty, v: str(i.v, 60) });
  }
  if (!lines.length) return fail('Los productos del pedido ya no están disponibles.');

  const total = lines.reduce((a, l) => a + l.price * l.qty, 0);
  await sql`
    insert into orders (store_id, customer, phone, notes, items, total)
    values (${store.id}, ${str(b.customer, 80)}, ${digits(b.phone).slice(0, 20)}, ${str(b.notes, 500)}, ${JSON.stringify(lines)}::jsonb, ${total})`;
  return json({ ok: true }, 201);
}
