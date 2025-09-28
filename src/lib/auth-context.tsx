
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Role } from './types';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';

// Define the shape of the Auth context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean, error?: string }>;
  logout: () => Promise<void>;
  register: (email: string, password?: string, options?: { name: string, studentId: string, role: Role }) => Promise<{ success: boolean, error?: string }>;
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
            email: profile.email,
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
    }, [supabase, router]);

    const login = async (email: string, password?: string) => {
        if (!password) return { success: false, error: "Password is required." };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { success: false, error: error.message };
        // On successful login, the onAuthStateChange listener will handle fetching the user profile and updating the state.
        // We can then redirect.
        router.push('/dashboard');
        return { success: true };
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        router.push('/');
    };

    const register = async (email: string, password?: string, options?: { name: string, studentId: string, role: Role }) => {
        if (!password || !options) {
            return { success: false, error: 'Password and user details are required.' };
        }
        const { name, studentId, role } = options;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name,
                    student_id: studentId,
                    role,
                    avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${name.split(' ').join('%20')}`,
                }
            }
        });

        if (error) return { success: false, error: error.message };
        
        // The trigger will now handle creating the profile and updating the student_ids table.
        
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
