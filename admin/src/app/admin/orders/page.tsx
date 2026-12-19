import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAuthorizedAdmin } from '@/lib/auth';
import { OrdersDashboard } from '@/components/orders/orders-dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAuthorizedAdmin(user)) {
    redirect('/admin/login');
  }

  return <OrdersDashboard userEmail={user.email ?? 'Admin'} />;
}

