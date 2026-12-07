import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export function isAuthorizedAdmin(user: User | null): boolean {
  if (!user) return false;

  const allowedEmails = process.env.ADMIN_EMAILS
    ?.split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails && allowedEmails.length > 0) {
    const email = user.email?.toLowerCase() ?? '';
    const hasAdminRole =
      user.app_metadata?.role === 'admin' ||
      user.user_metadata?.role === 'admin';
    return allowedEmails.includes(email) || hasAdminRole;
  }

  return true;
}

export async function requireAdminApiAuth(): Promise<
  { user: User; error: null } | { user: null; error: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (!isAuthorizedAdmin(user)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: 'Forbidden: admin access required' },
        { status: 403 }
      ),
    };
  }

  return { user, error: null };
}

