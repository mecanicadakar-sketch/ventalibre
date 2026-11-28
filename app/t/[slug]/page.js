import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { planOf } from '@/lib/plans';
import Storefront from './Storefront';

export const dynamic = 'force-dynamic';

async function load(slug) {
  const rows = await sql`
    select s.id, s.slug, s.name, s.tagline, s.whatsapp, s.hours, s.accent, u.plan
    from stores s join users u on u.id = s.user_id
    where s.slug = ${slug} and u.status = 'active'`;
  return rows[0] || null;
}

export async function generateMetadata({ params }) {
  const s = await load(params.slug);
  return s ? { title: s.name, description: s.tagline || `Catálogo de ${s.name}` } : { title: 'Tienda no encontrada' };
}

export default async function StorePage({ params }) {
  const store = await load(params.slug);
  if (!store) notFound();

  // Si el plan bajó, se muestran solo los productos que entran en el límite.
  const limit = planOf(store.plan).maxProducts;
  let products = await sql`
    select id, category_id as "categoryId", name, price, description, photos,
      variant_name as "variantName", variant_options as "variantOptions", stock
    from products where store_id = ${store.id} and active = true order by id`;
  if (limit !== null) products = products.slice(0, limit);
  const categories = await sql`select id, name from categories where store_id = ${store.id} order by id`;

  const info = { slug: store.slug, name: store.name, tagline: store.tagline, whatsapp: store.whatsapp, hours: store.hours, accent: store.accent };
  return <Storefront store={info} products={products.map((p) => ({ ...p, price: Number(p.price) }))} categories={categories} />;
}
