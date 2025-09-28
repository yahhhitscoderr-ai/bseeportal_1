
"use server";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { cookies } from "next/headers";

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

export async function createProfileForUser(userId: string, email: string, name: string, avatar_url: string): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const { error } = await supabase
        .from('profiles')
        .insert({
            id: userId,
            email,
            name,
            avatar_url,
            role: 'representative'
        });
    
    if (error) {
        console.error("Error creating profile manually:", error);
        return { success: false, error: "Could not create your profile. Please contact support." };
    }

    return { success: true };
}
