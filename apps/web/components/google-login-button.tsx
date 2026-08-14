'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { createClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/safe-next';

export function GoogleLoginButton({ next = '/mis-publicaciones' }: { next?: string }) {
  const [loading, setLoading] = useState(false);
  const signIn = async () => {
    setLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNextPath(next, '/mis-publicaciones'))}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) setLoading(false);
  };
  return (
    <Button size="lg" className="w-full" onClick={signIn} disabled={loading}>
      {loading ? <Spinner data-icon="inline-start" /> : <GoogleIcon />}
      Continuar con Google
    </Button>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" data-icon="inline-start" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.4Z"
      />
      <path
        fill="currentColor"
        opacity=".8"
        d="M12 22c2.7 0 5-.9 6.7-2.4L15.4 17a6 6 0 0 1-8.9-3.2H3.1v2.7A10 10 0 0 0 12 22Z"
      />
      <path
        fill="currentColor"
        opacity=".6"
        d="M6.5 13.8a6 6 0 0 1 0-3.6V7.5H3.1a10 10 0 0 0 0 9l3.4-2.7Z"
      />
      <path
        fill="currentColor"
        opacity=".9"
        d="M12 6a5.4 5.4 0 0 1 3.8 1.5l2.9-2.8A9.7 9.7 0 0 0 3.1 7.5l3.4 2.7A6 6 0 0 1 12 6Z"
      />
    </svg>
  );
}
