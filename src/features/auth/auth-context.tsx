import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestore-errors';
import { BLUEPRINT_LIMITS, clampString, normalizeE164Phone } from '../../lib/validation';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateProfileDetails: (displayName: string, phone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/operation-not-allowed') {
    return 'Email/password sign-in is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method, or use Google Sign-In.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before completing.';
  }
  return error instanceof Error ? error.message : 'Authentication failed.';
}

async function syncUserProfile(firebaseUser: User): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: firebaseUser.uid,
        displayName: String(data.displayName ?? firebaseUser.displayName ?? 'Customer'),
        email: String(data.email ?? firebaseUser.email ?? ''),
        phone: String(data.phone ?? ''),
      };
    }

    const displayName =
      clampString(
        firebaseUser.displayName || firebaseUser.email?.split('@')[0],
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH,
      ) || 'Customer';
    const email = clampString(firebaseUser.email, BLUEPRINT_LIMITS.EMAIL_MAX_LENGTH);

    await setDoc(userRef, {
      uid: firebaseUser.uid,
      displayName,
      email,
      phone: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: firebaseUser.uid,
      displayName,
      email,
      phone: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const synced = await syncUserProfile(nextUser);
          setProfile(synced);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Failed to load user profile.');
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const registerWithEmail = useCallback(
    async (displayNameRaw: string, email: string, password: string) => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const safeName =
          clampString(displayNameRaw, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH) || 'Customer';
        await updateProfile(credential.user, { displayName: safeName });
      } catch (error) {
        const message = formatAuthError(error);
        setAuthError(message);
        throw new Error(message);
      } finally {
        setAuthLoading(false);
      }
    },
    [],
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setProfile(null);
    } catch (error) {
      setAuthError(formatAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const updateProfileDetails = useCallback(
    async (displayNameRaw: string, phoneRaw: string) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);
      const displayName =
        clampString(displayNameRaw, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX_LENGTH) || 'Customer';
      const phone = clampString(normalizeE164Phone(phoneRaw), BLUEPRINT_LIMITS.PHONE_MAX_LENGTH);
      const email = clampString(user.email, BLUEPRINT_LIMITS.EMAIL_MAX_LENGTH);

      if (!BLUEPRINT_LIMITS.OPTIONAL_PHONE_PATTERN.test(phone)) {
        throw new Error('WhatsApp phone number must follow E.164 format (e.g. +60123456789).');
      }

      try {
        await updateDoc(userRef, {
          displayName,
          email,
          phone,
          updatedAt: serverTimestamp(),
        });
        setProfile({
          uid: user.uid,
          displayName,
          email,
          phone,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      authLoading,
      authError,
      clearAuthError,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      sendPasswordReset,
      signOutUser,
      updateProfileDetails,
    }),
    [
      user,
      profile,
      authReady,
      authLoading,
      authError,
      clearAuthError,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      sendPasswordReset,
      signOutUser,
      updateProfileDetails,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
