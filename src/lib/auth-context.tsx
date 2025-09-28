
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';

// Define the shape of the Auth context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean, error?: string }>;
  logout: () => Promise<void>;
  register: (email: string, password?: string, options?: { name: string, studentId: string }) => Promise<{ success: boolean, error?: string }>;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchUserProfile(supabase: SupabaseClient, supabaseUser: SupabaseUser): Promise<User | null> {
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();
    
    if (error) {
        console.error("Error fetching profile:", error);
        return null;
    }

    if (profile) {
        return {
            id: profile.id,
            name: profile.name,
            email: supabaseUser.email!,
            avatarUrl: profile.avatar_url,
            role: profile.role,
            bio: profile.bio,
            settings: {
                enableAiFilter: profile.enable_ai_filter
            },
            studentId: profile.student_id
        };
    }
    return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [supabase] = useState(() => createClientComponentClient());
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            setLoading(true);
            if (session?.user) {
                const profile = await fetchUserProfile(supabase, session.user);
                setUser(profile);
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        // Initial check
        const checkInitialSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                const profile = await fetchUserProfile(supabase, session.user);
                setUser(profile);
            }
            setLoading(false);
        };
        checkInitialSession();

        return () => {
            subscription.unsubscribe();
        };
    }, [supabase]);

    const login = async (email: string, password?: string) => {
        if (!password) return { success: false, error: "Password is required." };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { success: false, error: error.message };
        return { success: true };
    };

    const logout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const register = async (email: string, password?: string, options?: { name: string, studentId: string }) => {
        if (!password || !options) {
            return { success: false, error: 'Password and user details are required.' };
        }
        const { name, studentId } = options;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    student_id: studentId,
                    role: 'student', // Default role
                    bio: '',
                    avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${name}`,
                    enable_ai_filter: false,
                }
            }
        });

        if (error) return { success: false, error: error.message };
        if (!data.user) return { success: false, error: "Registration failed, please try again." };

        // The user profile is created via a trigger in Supabase, so onAuthStateChange will handle fetching it.
        return { success: true };
    };
  
    const updateUser = (updatedUser: User) => {
        setUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser }}>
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
