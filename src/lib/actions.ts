
"use server";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { cookies } from "next/headers";
import { redirect } from 'next/navigation';

export async function getUserProfile(userId: string): Promise<Profile | null> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
    
    if (error) {
        console.error("Server-side error fetching profile:", error);
        return null;
    }
    return profile;
}

export async function logoutAction(): Promise<{ success: boolean }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('Error logging out:', error.message);
        return { success: false };
    }
    return { success: true };
}
