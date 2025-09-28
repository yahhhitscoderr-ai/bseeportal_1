

"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, name: string, password?: string, studentId?: string, pin?: string) => Promise<boolean>;
  updateUser: (updatedUser: User) => void;
  supabase: SupabaseClient | null;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [supabase] = useState(() =>
    createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  );
  
  const setUser = (user: User | null) => {
    setUserState(user);
    if (user) {
      localStorage.setItem('campus-connect-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('campus-connect-user');
    }
  }


  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile) {
              const userEmail = session.user.email ?? profile.email;
              setUser({
                id: profile.id,
                name: profile.full_name,
                email: userEmail,
                avatarUrl: profile.avatar_url,
                role: profile.role || 'representative',
                bio: profile.bio || '',
                settings: { enableAiFilter: profile.enable_ai_filter || false },
              });
            } else {
              setUser(null);
            }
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
    
    // Auth state change will handle setting the user
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  };

  const register = async (email: string, name: string, password?: string, studentId?: string, pin?: string): Promise<boolean> => {
    if (!password || !studentId || !pin) return false;
    
    // Server-side validation of student ID is in register/actions.ts
    // This is a final client-side check.
    const { data: idData, error: idError } = await supabase
        .from('student_ids')
        .select('*')
        .eq('student_id', studentId)
        .single();
    
    if (idError || !idData || idData.pin !== pin || idData.is_registered) {
        console.error("Student ID validation failed on client before signup attempt.");
        return false;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name,
            }
        }
    });

    if (authError || !authData.user) {
        console.error("Error during sign up:", authError?.message);
        return false;
    }

    // Now, create the profile and update the student_id record
    const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: name,
        email: email,
        student_id: studentId,
        role: 'representative' // Default role
    });

    if (profileError) {
        console.error("Error creating profile:", profileError.message);
        // TODO: In a real app, you might want to delete the user from auth if profile creation fails
        return false;
    }

    const { error: updateIdError } = await supabase
        .from('student_ids')
        .update({ is_registered: true })
        .eq('student_id', studentId);

    if (updateIdError) {
        console.error("Error updating student ID status:", updateIdError.message);
        // This is not ideal, the user is created but the ID is not marked.
        // Requires manual correction or a more robust transaction.
    }
    
    router.push('/confirm-email');
    return true;
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser, supabase, setUser }}>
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
