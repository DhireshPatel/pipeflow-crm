// Supabase client for use in Server Components, Server Actions and Route Handlers.
// It reads/writes the auth session via Next.js cookies() so the session stays
// in sync between the browser and the server on every request.

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll is called from a Server Component where cookies can't be
            // written. This is safe to ignore because the middleware already
            // refreshes the session on every request.
          }
        },
      },
    }
  );
}
