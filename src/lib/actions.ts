
"use server";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getUserProfile(userId: string): Promise<Profile | null> {
    const supabase = createClient();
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
