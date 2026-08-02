import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// The root route has no UI of its own — it just routes the visitor to the
// right place depending on whether they're already signed in.
export default async function RootPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? '/dashboard' : '/login');
}
