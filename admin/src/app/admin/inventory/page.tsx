import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAuthorizedAdmin } from '@/lib/auth';
import { InventoryDashboard } from '@/components/inventory/inventory-dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminInventoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAuthorizedAdmin(user)) {
    redirect('/admin/login');
  }

  return <InventoryDashboard userEmail={user.email ?? 'Admin'} />;
}

