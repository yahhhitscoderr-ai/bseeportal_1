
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
