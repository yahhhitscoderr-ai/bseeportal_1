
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

export async function createProfileForUser(
    userId: string, 
    email: string, 
    name: string, 
    avatar_url: string, 
    studentId?: string
): Promise<{ success: boolean; error?: string, profile?: Profile }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // 1. Create the user profile
    const { data: newProfile, error: profileError } = await supabase
        .from('profiles')
        .insert({
            id: userId,
            email,
            name,
            avatar_url,
            role: 'representative', // Default role
            student_id: studentId
        })
        .select()
        .single();
    
    if (profileError) {
        console.error("Error creating profile in server action:", profileError);
        return { success: false, error: "Could not create your profile. Please contact support." };
    }

    // 2. If studentId is provided, mark it as registered
    if (studentId) {
        const { error: studentIdError } = await supabase
            .from('student_ids')
            .update({ is_registered: true, user_id: userId, user_name: name })
            .eq('student_id', studentId);

        if (studentIdError) {
            console.error("Error marking student ID as registered:", studentIdError);
            // This is a non-critical error for the user flow, but should be logged.
        }
    }

    return { success: true, profile: newProfile };
}
