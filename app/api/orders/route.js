import { sql } from '@/lib/db';
import { json, requireStore } from '@/lib/api';

export async function GET() {
  const { user, error } = await requireStore();
  if (error) return error;
  const rows = await sql`
    select id, customer, phone, notes, items, total, status, created_at
    from orders where store_id = ${user.store_id} order by created_at desc limit 200`;
  return json({ orders: rows });
}
