import { sql } from './db';
import { str } from './api';
import { planOf } from './plans';

// Valida y limpia lo que llega del cliente. Los límites del plan se aplican acá, en el servidor.
export async function cleanProduct(b, user) {
  const name = str(b.name, 120);
  if (!name) return { error: 'Poné un nombre al producto.' };

  const plan = planOf(user.plan);
  const photos = (Array.isArray(b.photos) ? b.photos : [])
    .filter((x) => typeof x === 'string' && x.startsWith('data:image/') && x.length < 400000)
    .slice(0, plan.maxPhotos);

  let category_id = null;
  if (b.categoryId) {
    const id = Number(b.categoryId);
    const ok = Number.isInteger(id) && (await sql`select 1 from categories where id = ${id} and store_id = ${user.store_id}`).length;
    if (ok) category_id = id;
  }

  const stockRaw = b.stock;
  const stock = stockRaw === null || stockRaw === undefined || stockRaw === '' ? null : Math.max(0, Math.round(Number(stockRaw)) || 0);

  return {
    name,
    price: Math.max(0, Math.round(Number(b.price)) || 0),
    description: str(b.description, 2000),
    category_id,
    photos,
    variant_name: str(b.variantName, 40),
    variant_options: str(b.variantOptions, 300),
    stock,
    active: b.active !== false,
  };
}
