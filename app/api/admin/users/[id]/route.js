import { sql } from '@/lib/db';
import { fail, json, requireAdmin } from '@/lib/api';
import { PLAN_KEYS } from '@/lib/plans';

export async function PATCH(req, { params }) {
  const { user, error } = await requireAdmin();
  if (error) return error;
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(id)) return fail('Usuario inválido.');

  if (b.plan !== undefined) {
    if (!PLAN_KEYS.includes(b.plan)) return fail('Plan inválido.');
    await sql`update users set plan = ${b.plan} where id = ${id}`;
  }
  if (b.status !== undefined) {
    if (!['active', 'suspended'].includes(b.status)) return fail('Estado inválido.');
    if (id === user.id) return fail('No podés suspender tu propia cuenta.');
    await sql`update users set status = ${b.status} where id = ${id}`;
  }
  return json({ ok: true });
}
