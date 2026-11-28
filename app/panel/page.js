import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { PLANS } from '@/lib/plans';
import Panel from './Panel';

export const metadata = { title: 'Mi panel · Venta Libre App' };
export const dynamic = 'force-dynamic';

export default async function PanelPage() {
  const u = await currentUser();
  if (!u) redirect('/login');
  return (
    <Panel
      user={{ email: u.email, slug: u.slug, plan: u.plan, isAdmin: u.isAdmin, storeName: u.store_name }}
      plans={PLANS}
      supportWhatsapp={process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || ''}
    />
  );
}
