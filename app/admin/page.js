import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { PLANS } from '@/lib/plans';
import AdminApp from './AdminApp';

export const metadata = { title: 'Administrador · Venta Libre App' };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const u = await currentUser();
  if (!u) redirect('/login');
  if (!u.isAdmin) redirect('/panel');
  return <AdminApp plans={PLANS} me={u.id} />;
}
