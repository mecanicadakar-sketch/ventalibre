import { sql } from '@/lib/db';
import { fail, json, requireStore, str } from '@/lib/api';
import { digits } from '@/lib/format';

const ACCENTS = ['#2547F5', '#0E8F5B', '#D8362B', '#6B3FD4', '#E26A00'];

export async function GET() {
  const { user, error } = await requireStore();
  if (error) return error;
  const [s] = await sql`select slug, name, tagline, whatsapp, hours, accent from stores where id = ${user.store_id}`;
  return json({ store: s });
}

export async function PUT(req) {
  const { user, error } = await requireStore();
  if (error) return error;
  const b = await req.json().catch(() => ({}));
  const name = str(b.name, 60);
  if (name.length < 2) return fail('Ponele un nombre a tu tienda.');
  const accent = ACCENTS.includes(b.accent) ? b.accent : ACCENTS[0];
  await sql`
    update stores set name = ${name}, tagline = ${str(b.tagline, 120)}, whatsapp = ${digits(b.whatsapp).slice(0, 20)},
      hours = ${str(b.hours, 120)}, accent = ${accent}
    where id = ${user.store_id}`;
  return json({ ok: true });
}
