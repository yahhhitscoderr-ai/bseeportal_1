




"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter } from 'next/navigation';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendEmailVerification, updateProfile } from 'firebase/auth';
import { app } from './firebase/client'; // Import the Firebase app instance

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, name: string, password?: string) => Promise<User | null>;
  updateUser: (updatedUser: User) => void;
  setUser: (user: User | null) => void;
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
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        // For now, we'll create a mock user object.
        // In a real app, you would fetch the user's profile from a database like Firestore.
        const userProfile: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'New User',
          email: firebaseUser.email || '',
          avatarUrl: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1484863137850-59afcfe05386?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbWlsaW5nfGVufDB8fHx8MTc1ODkwMDczMHww&ixlib=rb-4.1.0&q=80&w=1080',
          role: 'representative', // default role
          bio: '',
          settings: { enableAiFilter: false },
        };
        setUser(userProfile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // Also check for stored user for initial load to avoid flicker
    try {
      const storedUser = localStorage.getItem('campus-connect-user');
      if (storedUser) {
        setUserState(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Could not parse user from localStorage", error);
      localStorage.removeItem('campus-connect-user');
    } finally {
      setLoading(false);
    }
    
    return () => unsubscribe();
  }, [auth, router]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    setLoading(true);
    if (!password) {
        setLoading(false);
        return false;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      if (!userCredential.user.emailVerified) {
        await signOut(auth); // Sign out user if email is not verified
        return false;
      }
      return true;
    } catch (error) {
      console.error("Firebase login error:", error);
      setLoading(false);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    router.push('/');
  };

  const register = async (email: string, name: string, password?: string): Promise<User | null> => {
    if (!password) return null;
    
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

      await signOut(auth);
      return newUser;
    } catch (error) {
        console.error("Error during sign up:", error);
        return null;
    }
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser, setUser }}>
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
