
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile, Role } from './types';
import { useRouter } from 'next/navigation';
import { createClient } from './supabase/client';
import type { AuthError, SignUpWithPasswordCredentials, User as SupabaseUser } from '@supabase/supabase-js';
import { getUserProfile, logoutAction } from './actions';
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

  const mapProfileToUser = (profile: Profile, sessionUser: SupabaseUser): User => {
    const name = profile.name || sessionUser.email?.split('@')[0] || 'User';
    return {
        id: profile.id,
        name: name,
        email: sessionUser.email || '',
        avatarUrl: profile.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
        role: profile.role || 'student',
        bio: profile.bio || '',
        settings: { enableAiFilter: profile.enable_ai_filter || false },
        studentId: profile.student_id
    }
  };

  const handleAuthStateChange = async (session: any) => {
    if (session?.user) {
        let profile = await getUserProfile(session.user.id);
        
        if (profile) {
            setUser(mapProfileToUser(profile, session.user));
        } else {
             // This can happen if profile creation fails after signup.
             console.error(`Profile not found for user ${session.user.id}. Logging out.`);
             await logoutAction();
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
    setLoading(true);
    const result = await logoutAction();
    if(result.success) {
        setUser(null);
        router.push('/');
    }
    setLoading(false);
  };

  const register = async (email: string, password?: string, options?: { name: string, studentId: string }): Promise<RegistrationResult> => {
    if (!password || !options) return { user: null, error: 'Password and options are required.' };
    
    const { name, studentId } = options;

    // 1. Sign up the user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });

    if (authError) {
        console.error("Error during sign up:", authError);
        return { user: null, error: authError.message };
    }
    
    if (!authData.user) {
        return { user: null, error: "Registration succeeded but no user was returned." };
    }

    const userId = authData.user.id;

    // 2. Create the user profile in the 'profiles' table, now including the student_id
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
          id: userId,
          name,
          avatar_url: `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
          role: 'student',
          student_id: studentId,
      });

    if (profileError) {
        console.error("CRITICAL: User signed up but profile creation failed:", profileError);
        // Here you might want to delete the auth user to prevent orphaned accounts.
        return { user: null, error: "Your account was created but your profile could not be set up. Please contact support." };
    }
    
    // 3. Mark the student ID as registered
    const registrationResult = await markStudentIdAsRegistered(studentId, userId, name);
    if (!registrationResult.success) {
      console.error("CRITICAL: Failed to mark student ID as registered after profile creation. Error:", registrationResult.error);
       // This is a data inconsistency issue but the user is already created.
    }
    
    return { user: authData.user };
  };
  
  const updateUser = async (updatedUser: User) => {
    // Optimistically update the local state
    setUserState(updatedUser);

    const { error } = await supabase
      .from('profiles')
      .update({
        name: updatedUser.name,
        bio: updatedUser.bio,
        enable_ai_filter: updatedUser.settings.enableAiFilter,
      })
      .eq('id', updatedUser.id)
    
    if(error) {
        console.error("Failed to update user profile in DB", error);
        // TODO: Optionally revert state or show toast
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
