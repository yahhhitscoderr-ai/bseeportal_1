
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile } from './types';
import { useRouter } from 'next/navigation';
import { createClient } from './supabase/client';
import type { AuthError, SignUpWithPasswordCredentials, User as SupabaseUser } from '@supabase/supabase-js';
import { getUserProfile } from './actions';
import { markStudentIdAsRegistered } from '@/app/register/actions';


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
  register: (email: string, password?: string, options?: { name: string, studentId: string }) => Promise<RegistrationResult>;
  updateUser: (updatedUser: User) => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();
  
  const setUser = (user: User | null) => {
    setUserState(user);
  }

  const mapProfileToUser = (profile: Profile): User => {
    const name = profile.name || profile.email?.split('@')[0] || 'User';
    return {
        id: profile.id,
        name: name,
        email: profile.email || '',
        avatarUrl: profile.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
        role: profile.role || 'representative',
        bio: profile.bio || '',
        settings: { enableAiFilter: profile.enable_ai_filter || false },
        studentId: profile.student_id
    }
  };

  const handleAuthStateChange = async (session: any) => {
    if (session?.user) {
        let profile = await getUserProfile(session.user.id);
        
        if (profile) {
            setUser(mapProfileToUser(profile));
        } else {
             // This case should ideally not be hit with the new robust registration flow
             console.error(`Profile not found for user ${session.user.id}. Logging out.`);
             await supabase.auth.signOut();
             setUser(null);
        }
    } else {
        setUser(null);
    }
  }

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        setLoading(true);
        if (event === 'SIGNED_IN') {
            await handleAuthStateChange(session);
        } else if (event === 'SIGNED_OUT') {
            setUser(null);
            router.push('/');
        } else if (session) {
            await handleAuthStateChange(session);
        } else {
            setUser(null);
        }
        setLoading(false);
    });

    // Initial check
    (async () => {
        const { data: { session } } = await supabase.auth.getSession();
        await handleAuthStateChange(session);
        setLoading(false);
    })();


    return () => {
        subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password?: string): Promise<LoginResult> => {
    setLoading(true);
    try {
        if (!password) {
            return { success: false, error: 'Password is required' };
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        
        if (error) {
          console.error("Supabase login error:", error.message);
          if (error.message === 'Email not confirmed') {
            router.push(`/confirm-email?email=${encodeURIComponent(email)}`);
            return { success: false, error: error.message };
          }
          return { success: false, error: error.message };
        }
        
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const register = async (email: string, password?: string, options?: { name: string, studentId: string }): Promise<RegistrationResult> => {
    if (!password) return { user: null, error: 'Password is required.' };
    
    const credentials: SignUpWithPasswordCredentials = {
      email,
      password,
      options: {
        data: {
            name: options?.name,
            student_id: options?.studentId,
        }
      }
    };

    const { data, error } = await supabase.auth.signUp(credentials);

    if (error) {
        console.error("Error during sign up:", error);
        return { user: null, error: error.message };
    }
    
    if (data.user && options) {
      // Don't create profile here. It will be created on first login after email confirmation.
      // Just mark the student ID as "pending" or associate it if needed.
      const registrationResult = await markStudentIdAsRegistered(options.studentId, data.user.id, options.name, email);
       if (!registrationResult.success) {
          // This is a serious issue as it can lead to data inconsistency.
          console.error("CRITICAL: Failed to mark student ID during registration. Error:", registrationResult.error);
          // Don't block the user from signing up, but log this for admin attention.
       }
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
