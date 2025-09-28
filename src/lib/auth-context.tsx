
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendEmailVerification, updateProfile, AuthError, NextOrObserver, User as FirebaseUser } from 'firebase/auth';
import { app } from './firebase/client'; // Import the Firebase app instance

interface RegistrationResult {
    user: User | null;
    error?: string;
}

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<LoginResult>;
  logout: () => void;
  register: (email: string, name: string, password?: string) => Promise<RegistrationResult>;
  updateUser: (updatedUser: User) => void;
  setUser: (user: User | null) => void;
  resendVerification: () => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const auth = getAuth(app);
  
  const setUser = (user: User | null) => {
    setUserState(user);
    if (user) {
      localStorage.setItem('campus-connect-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('campus-connect-user');
    }
  }


  useEffect(() => {
    const handleAuthChange: NextOrObserver<FirebaseUser> = (firebaseUser) => {
        if (firebaseUser) {
            if (firebaseUser.emailVerified) {
                const userProfile: User = {
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName || 'New User',
                    email: firebaseUser.email || '',
                    avatarUrl: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1484863137850-59afcfe05386?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbWlsaW5nfGVufDB8fHx8MTc1ODkwMDczMHww&ixlib=rb-4.1.0&q=80&w=1080',
                    role: user?.role || 'representative', // Preserve role on re-auth
                    bio: user?.bio || '',
                    settings: user?.settings || { enableAiFilter: false },
                };
                setUser(userProfile);
            } else {
                // User exists but email is not verified, keep them logged out from app state
                setUser(null);
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    };

    const unsubscribe = onAuthStateChanged(auth, handleAuthChange);

    try {
        const storedUser = localStorage.getItem('campus-connect-user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            // Quick check to see if the user object in storage is still valid
            if (auth.currentUser && auth.currentUser.uid === parsedUser.id && auth.currentUser.emailVerified) {
                 setUserState(parsedUser);
            }
        }
    } catch (error) {
        console.error("Could not parse user from localStorage", error);
        localStorage.removeItem('campus-connect-user');
    } finally {
        setLoading(false);
    }
    
    return () => unsubscribe();
  }, [auth]);

  const login = async (email: string, password?: string): Promise<LoginResult> => {
    setLoading(true);
    if (!password) {
        setLoading(false);
        return { success: false, error: 'Password is required' };
    }
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      if (!userCredential.user.emailVerified) {
        await signOut(auth);
        return { success: false, error: "auth/email-not-verified" };
      }
      return { success: true };
    } catch (error) {
      console.error("Firebase login error:", error);
      setLoading(false);
      const authError = error as AuthError;
      return { success: false, error: authError.code || 'auth/generic-error' };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    router.push('/');
  };

  const register = async (email: string, name: string, password?: string): Promise<RegistrationResult> => {
    if (!password) return { user: null, error: 'Password is required.' };
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      await sendEmailVerification(userCredential.user);
      
      const newUser: User = {
          id: userCredential.user.uid,
          name: name,
          email: email,
          avatarUrl: 'https://images.unsplash.com/photo-1484863137850-59afcfe05386?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbWlsaW5nfGVufDB8fHx8MTc1ODkwMDczMHww&ixlib=rb-4.1.0&q=80&w=1080',
          role: 'representative',
          bio: '',
          settings: { enableAiFilter: false },
      };

      await signOut(auth); // Sign out immediately, user must verify email before logging in.
      return { user: newUser };
    } catch (error) {
        console.error("Error during sign up:", error);
        const authError = error as AuthError;
        return { user: null, error: authError.code || 'auth/generic-error' };
    }
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };
  
  const resendVerification = async (): Promise<{ success: boolean; error?: string }> => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
        try {
            await sendEmailVerification(firebaseUser);
            return { success: true };
        } catch (error) {
            console.error("Error resending verification email:", error);
            const authError = error as AuthError;
            return { success: false, error: authError.message };
        }
    }
    return { success: false, error: "No user is currently signed in to resend verification." };
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser, setUser, resendVerification }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
