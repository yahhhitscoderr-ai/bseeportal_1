
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile } from './types';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/auth-helpers-nextjs';
import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';

// Define the shape of the Auth context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  register: (email: string, password?: string, options?: { name: string, studentId: string }) => Promise<{ error?: string }>;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to create a Supabase client for the browser
const createClient = () => createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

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
    const supabase = createClient();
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
        if (!password) return { error: "Password is required." };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        return {};
    };

    const logout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const register = async (email: string, password?: string, options?: { name: string, studentId: string }) => {
        if (!password || !options) {
            return { error: 'Password and options are required.' };
        }
        const { name, studentId } = options;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    student_id: studentId,
                    role: 'student'
                }
            }
        });

        if (error) return { error: error.message };
        if (!data.user) return { error: "Registration failed, please try again." };

        // The user profile is created via a trigger in Supabase,
        // so onAuthStateChange will handle fetching it.
        return {};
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