import { sql } from '@/lib/db';
import { fail, json, requireStore } from '@/lib/api';
import { planOf } from '@/lib/plans';
import { cleanProduct } from '@/lib/products';

export async function GET() {
  const { user, error } = await requireStore();
  if (error) return error;
  const rows = await sql`
    select id, category_id, name, price, description, photos, variant_name, variant_options, stock, active
    from products where store_id = ${user.store_id} order by id desc`;
  return json({ products: rows });
}

export async function POST(req) {
  const { user, error } = await requireStore();
  if (error) return error;
  const plan = planOf(user.plan);

  const [{ c }] = await sql`select count(*)::int as c from products where store_id = ${user.store_id}`;
  if (plan.maxProducts !== null && c >= plan.maxProducts) {
    return fail(
      `Tu plan ${plan.label} permite hasta ${plan.maxProducts} productos. Cambiá de plan para agregar más.`,
      403,
      { code: 'limit' }
    );
  }

  const b = await req.json().catch(() => ({}));
  const p = await cleanProduct(b, user);
  if (p.error) return fail(p.error);

  const [row] = await sql`
    insert into products (store_id, category_id, name, price, description, photos, variant_name, variant_options, stock, active)
    values (${user.store_id}, ${p.category_id}, ${p.name}, ${p.price}, ${p.description}, ${JSON.stringify(p.photos)}::jsonb,
            ${p.variant_name}, ${p.variant_options}, ${p.stock}, ${p.active})
    returning id`;
  return json({ id: row.id }, 201);
}
