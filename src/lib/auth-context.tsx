
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile } from './types';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from './supabase/client';
import type { AuthError, SignUpWithPasswordCredentials, User as SupabaseUser } from '@supabase/supabase-js';
import { getUserProfile, createProfileForUser } from './actions';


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
  createProfileForExistingUser?: () => Promise<{success: boolean, error?: string}>;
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
  }

  const handleAuthStateChange = async (session: any) => {
    if (session?.user) {
        const profile = await getUserProfile(session.user.id);
        if (profile) {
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
        } else {
             // If profile is not found on initial load, do nothing.
             // The login function will handle the "Profile not found" case specifically.
             // This prevents logging out a user who might be in the process of creating their profile.
             console.log(`Profile not found for user ${session.user.id} on initial auth state change. This is expected if the user is new.`);
        }
    } else {
        setUser(null);
    }
  }

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        setLoading(true);
        await handleAuthStateChange(session);
        setLoading(false);
    });

    return () => {
        subscription.unsubscribe();
    };
  }, []);
  
  const createProfileForExistingUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "You must be logged in to create a profile." };
    }
    
    // Default values
    const name = user.user_metadata.name || user.email?.split('@')[0] || 'New User';
    const avatar = user.user_metadata.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${name}`;
    const studentId = user.user_metadata.studentId;

    return await createProfileForUser(user.id, user.email!, name, avatar, studentId);
  }


  const login = async (email: string, password?: string): Promise<LoginResult> => {
    setLoading(true);
    try {
        if (!password) {
            return { success: false, error: 'Password is required' };
        }
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        
        if (error) {
          console.error("Supabase login error:", error.message);
          return { success: false, error: error.message };
        }
        
        if (data.user) {
            const profile = await getUserProfile(data.user.id);
            if(profile) {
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
                return { success: true };
            } else {
                return { success: false, error: 'Profile not found' };
            }
        }
        
        return { success: false, error: 'An unknown error occurred during login.' };
    } catch (error: any) {
        return { success: false, error: error.message };
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/');
  };

  const register = async (email: string, password?: string, options?: { name: string, studentId: string }): Promise<RegistrationResult> => {
    if (!password) return { user: null, error: 'Password is required.' };
    
    const credentials: SignUpWithPasswordCredentials = {
      email,
      password,
      options: {
        data: {
          name: options?.name,
          avatar_url: `https://api.dicebear.com/6.x/initials/svg?seed=${options?.name}`,
          studentId: options?.studentId,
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
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser, setUser, createProfileForExistingUser }}>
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
