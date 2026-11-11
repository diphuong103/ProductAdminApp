import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';

import { requireAuth } from '@/lib/firebase';

export function signInAdmin(email: string, password: string) {
  return signInWithEmailAndPassword(requireAuth(), email.trim(), password);
}

export function signOutAdmin() {
  return signOut(requireAuth());
}

export function observeAuthState(callback: (user: User | null) => void) {
  return onAuthStateChanged(requireAuth(), callback);
}
