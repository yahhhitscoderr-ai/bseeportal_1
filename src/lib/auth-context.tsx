
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile } from './types';
import { useRouter, usePathname } from 'next/navigation';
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

async function createProfileForUser(supabaseUser: SupabaseUser): Promise<Profile | null> {
    const supabase = createClient();
    const name = supabaseUser.user_metadata.name || supabaseUser.email?.split('@')[0] || 'New User';
    const avatar_url = supabaseUser.user_metadata.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${name}`;
    const studentId = supabaseUser.user_metadata.studentId;

    // 1. Create the user profile
    const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert({
            id: supabaseUser.id,
            email: supabaseUser.email,
            name,
            avatar_url,
            role: 'representative', // Default role
            student_id: studentId
        }).select().single();
    
    if (profileError) {
        console.error("Error creating profile automatically:", profileError);
        return null;
    }

    // 2. If studentId is provided, mark it as registered
    if (studentId) {
        await markStudentIdAsRegistered(studentId, supabaseUser.id, name);
    }
    
    return newProfile;
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();
  
  const setUser = (user: User | null) => {
    setUserState(user);
  }

  const mapProfileToUser = (profile: Profile): User => ({
      id: profile.id,
      name: profile.name || '',
      email: profile.email || '',
      avatarUrl: profile.avatar_url || `https://api.dicebear.com/6.x/initials/svg?seed=${profile.name}`,
      role: profile.role || 'representative',
      bio: profile.bio || '',
      settings: { enableAiFilter: profile.enable_ai_filter || false },
      studentId: profile.student_id
  });

  const handleAuthStateChange = async (session: any) => {
    if (session?.user) {
        let profile = await getUserProfile(session.user.id);
        
        if (!profile) {
            // If profile doesn't exist, create it automatically.
            console.log(`Profile not found for user ${session.user.id}. Attempting to create one.`);
            profile = await createProfileForUser(session.user);
        }

        if (profile) {
            setUser(mapProfileToUser(profile));
        } else {
             console.error(`Failed to get or create a profile for user ${session.user.id}. Logging out.`);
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
             // onAuthStateChange fires with SIGNED_IN before the login function completes.
             // We let the login function handle the profile logic for a smoother UX.
        } else if (event === 'SIGNED_OUT') {
            setUser(null);
        } else if (session) {
             // For initial load and token refreshes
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
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        
        if (error) {
          console.error("Supabase login error:", error.message);
          return { success: false, error: error.message };
        }
        
        if (data.user) {
            let profile = await getUserProfile(data.user.id);
            if (!profile) {
                 console.log(`Profile not found on login for user ${data.user.id}. Attempting to create one.`);
                 profile = await createProfileForUser(data.user);
            }

            if(profile) {
                setUser(mapProfileToUser(profile));
                return { success: true };
            } else {
                 return { success: false, error: 'Could not find or create a user profile.' };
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

    // We don't create the profile here anymore. It will be created on first login after email verification.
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
