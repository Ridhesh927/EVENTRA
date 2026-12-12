import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../../lib/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  hasPasswordProvider: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  addPassword: (newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function requireAuth() {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured. Add VITE_FIREBASE_* env vars.');
  }
  return auth;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    const firebaseAuth = requireAuth();
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const firebaseAuth = requireAuth();
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    await updateProfile(credential.user, { displayName: fullName });
    await sendEmailVerification(credential.user);
    setUser({ ...credential.user, displayName: fullName });
  };

  const loginWithGoogle = async () => {
    const firebaseAuth = requireAuth();
    await signInWithPopup(firebaseAuth, googleProvider);
  };

  const resetPassword = async (email: string) => {
    const firebaseAuth = requireAuth();
    await sendPasswordResetEmail(firebaseAuth, email);
  };

  const sendVerificationEmail = async () => {
    const firebaseAuth = requireAuth();
    if (!firebaseAuth.currentUser) {
      throw new Error('No authenticated user.');
    }
    await sendEmailVerification(firebaseAuth.currentUser);
  };

  const addPassword = async (newPassword: string) => {
    const firebaseAuth = requireAuth();
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) {
      throw new Error('No authenticated user.');
    }
    await updatePassword(currentUser, newPassword);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const firebaseAuth = requireAuth();
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('No authenticated user with email.');
    }
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, newPassword);
  };

  const logout = async () => {
    const firebaseAuth = requireAuth();
    await signOut(firebaseAuth);
  };

  const hasPasswordProvider = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        hasPasswordProvider,
        login,
        register,
        loginWithGoogle,
        resetPassword,
        sendVerificationEmail,
        addPassword,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
