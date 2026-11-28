import { sql } from '@/lib/db';
import { json, requireAdmin } from '@/lib/api';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const rows = await sql`
    select u.id, u.email, u.plan, u.status, u.created_at, s.slug, s.name as store_name,
      (select count(*)::int from products p where p.store_id = s.id) as products,
      (select count(*)::int from orders o where o.store_id = s.id) as orders
    from users u left join stores s on s.user_id = u.id
    order by u.created_at desc limit 1000`;
  return json({ users: rows });
}
