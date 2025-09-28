
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile } from './types';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from './supabase/client';
import type { AuthError, SignUpWithPasswordCredentials, User as SupabaseUser } from '@supabase/supabase-js';

interface RegistrationResult {
    user: SupabaseUser | null;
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
  register: (email: string, password?: string, options?: { name: string }) => Promise<RegistrationResult>;
  updateUser: (updatedUser: User) => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  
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
        setLoading(true);
        if (session?.user) {
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (error) {
                console.error("Error fetching profile:", error);
                // Log out the user if their profile is missing, as the app cannot function.
                await supabase.auth.signOut();
                setUser(null);
                // Provide a more specific error for the developer in the console.
                console.error("Supabase profile fetch error. This could be due to RLS policies or a missing profile. Logging user out.");
            } else if (profile) {
                const appUser: User = {
                    id: profile.id,
                    name: profile.name || '',
                    email: profile.email || '',
                    avatarUrl: profile.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${profile.name}`,
                    role: profile.role || 'representative',
                    bio: profile.bio || '',
                    settings: { enableAiFilter: profile.enable_ai_filter || false },
                    studentId: profile.student_id
                };
                setUser(appUser);
                if (pathname === '/' || pathname === '/register' || pathname === '/confirm-email') {
                    router.replace('/dashboard');
                }
            } else {
                 // This case handles when there's no error, but the profile is still null.
                 // This can happen if the handle_new_user trigger fails silently.
                 await supabase.auth.signOut();
                 setUser(null);
                 console.error(`Profile not found for user ${session.user.id}. Logging user out.`);
            }
        } else {
            setUser(null);
            if (pathname !== '/' && pathname !== '/register' && !pathname.startsWith('/confirm-email') && !pathname.startsWith('/admin')) {
                router.replace('/');
            }
        }
        setLoading(false);
    });

    return () => {
        subscription.unsubscribe();
    };
  }, []);


  const login = async (email: string, password?: string): Promise<LoginResult> => {
    setLoading(true);
    if (!password) {
        setLoading(false);
        return { success: false, error: 'Password is required' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      setLoading(false);
      console.error("Supabase login error:", error.message);
      return { success: false, error: error.message };
    }
    // Auth state change will handle setting user and redirecting
    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  };

  const register = async (email: string, password?: string, options?: { name: string }): Promise<RegistrationResult> => {
    if (!password) return { user: null, error: 'Password is required.' };
    
    const credentials: SignUpWithPasswordCredentials = {
      email,
      password,
      options: {
        data: {
          name: options?.name,
          avatar_url: `https://api.dicebear.com/6.x/initials/svg?seed=${options?.name}`
        }
      }
    };

    const { data, error } = await supabase.auth.signUp(credentials);

    if (error) {
        console.error("Error during sign up:", error);
        return { user: null, error: error.message };
    }

    return { user: data.user };
  };
  
  const updateUser = async (updatedUser: User) => {
    setUser(updatedUser);
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: updatedUser.name,
        bio: updatedUser.bio,
        enable_ai_filter: updatedUser.settings.enableAiFilter,
      })
      .eq('id', updatedUser.id)
    
    if(error) {
        console.error("Failed to update user profile in DB", error);
        // Optionally revert state
    }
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
