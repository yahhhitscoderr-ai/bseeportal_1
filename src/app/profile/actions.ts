
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from 'next/headers';

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    
    // The RLS policy on the 'profiles' table should allow users to update their own profile.
    // The policy should look like: (uid() = id) for UPDATE
    try {
        const { error } = await supabase
            .from('profiles')
            .update({ avatar_url: avatarUrl })
            .eq('id', userId);

        if (error) {
            console.error("Error updating avatar in DB:", error);
            // This error message is more specific for the user.
            return { success: false, error: `Database error: Could not save the new avatar. Please check your Row Level Security policies in Supabase for the 'profiles' table to ensure users can update their own profile.` };
        }

        revalidatePath('/profile');
        revalidatePath('/dashboard'); // Revalidate dashboard to show new avatar in header
        revalidatePath('/messenger'); // Revalidate messenger
        
        return { success: true };
    } catch (e: any) {
        console.error("Unexpected error in updateAvatarAction:", e);
        return { success: false, error: "An unexpected server error occurred." };
    }
}
