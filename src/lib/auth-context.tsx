"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, StudentId } from './types';
import { users as mockUsers, studentIds as mockStudentIds } from './data';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  validateStudentId: (studentId: string, pin: string) => Promise<boolean>;
  register: (studentId: string, email: string, name: string) => Promise<boolean>;
  updateUser: (updatedUser: User) => void;
  supabase: SupabaseClient | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [supabase] = useState(() =>
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  );

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
            const foundUser = mockUsers.find(u => u.email.toLowerCase() === session.user.email?.toLowerCase());
            if (foundUser) {
                setUser(foundUser);
                localStorage.setItem('campus-connect-user', JSON.stringify(foundUser));
            }
        } else {
            setUser(null);
            localStorage.removeItem('campus-connect-user');
        }
        setLoading(false);
    });

    // Also check for stored user for initial load to avoid flicker
    try {
      const storedUser = localStorage.getItem('campus-connect-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Could not parse user from localStorage", error);
      localStorage.removeItem('campus-connect-user');
    } finally {
      setLoading(false);
    }
    
    return () => {
        subscription.unsubscribe();
    };
  }, [supabase, router]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    setLoading(true);
    if (!password) {
        setLoading(false);
        return false;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        console.error("Supabase login error:", error.message);
        setLoading(false);
        return false;
    }
    
    const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('campus-connect-user', JSON.stringify(foundUser));
      setLoading(false);
      return true;
    }

    setLoading(false);
    return false;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('campus-connect-user');
    router.push('/');
  };

  const validateStudentId = async (studentId: string, pin: string): Promise<boolean> => {
    const record = mockStudentIds.find(
      (id) => id.studentId === studentId && id.pin === pin
    );
    return !!record && !record.isRegistered;
  };

  const register = async (studentId: string, email: string, name: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from('registration_requests')
      .insert([
        { student_id: studentId, email, name, status: 'pending' },
      ])

    if(error){
        console.error("Error creating registration request", error);
        return false;
    }
    return true;
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('campus-connect-user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, validateStudentId, register, updateUser, supabase }}>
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
