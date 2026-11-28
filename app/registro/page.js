import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import AuthForm from '../components/AuthForm';

export const metadata = { title: 'Crear cuenta · Venta Libre App' };

export default async function RegisterPage() {
  if (await currentUser()) redirect('/panel');
  return <AuthForm mode="register" />;
}
