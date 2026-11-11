import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';

import { auth } from '@/lib/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [loading, setLoading] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) return;
    return auth.onAuthStateChanged((nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
  }, []);

  return { user, loading, configured: Boolean(auth) };
}
