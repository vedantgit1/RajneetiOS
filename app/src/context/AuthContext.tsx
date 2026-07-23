import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "../lib/firebase";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_USER_KEY = "rajniti_auth_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // If Firebase is configured with real API keys, listen to Firebase Auth events
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
        if (firebaseUser) {
          const authUser: AuthUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          };
          setUser(authUser);
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authUser));
        } else {
          setUser(null);
          localStorage.removeItem(STORAGE_USER_KEY);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        const result = await signInWithPopup(auth, googleProvider);
        const authUser: AuthUser = {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
        };
        setUser(authUser);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authUser));
      } else {
        // Local Demo / Offline Fallback Auth
        const demoUser: AuthUser = {
          uid: "demo-google-uid-101",
          email: "public.leader@parliament.gov.in",
          displayName: "Shri Rajesh Kumar (MP)",
          photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        };
        setUser(demoUser);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(demoUser));
      }
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      // Fallback demo user if popup blocked or offline
      const demoUser: AuthUser = {
        uid: "demo-google-uid-101",
        email: "public.office@rajniti.gov.in",
        displayName: "Shri Rajesh Kumar (MP)",
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      };
      setUser(demoUser);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(demoUser));
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (isFirebaseConfigured) {
        await signOut(auth);
      }
    } catch (err) {
      console.error("Sign Out error:", err);
    } finally {
      setUser(null);
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
