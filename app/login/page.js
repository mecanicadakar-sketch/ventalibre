import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import AuthForm from '../components/AuthForm';

export const metadata = { title: 'Ingresar · Venta Libre App' };

export default async function LoginPage() {
  if (await currentUser()) redirect('/panel');
  return <AuthForm mode="login" />;
}
