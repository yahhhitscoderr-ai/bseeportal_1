
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from 'next/headers';

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    
    try {
        const { error } = await supabase
            .from('profiles')
            .update({ avatar_url: avatarUrl })
            .eq('id', userId);

        if (error) {
            console.error("Error updating avatar in DB:", error);
            return { success: false, error: "Database error: Could not save the new avatar. Please check your Row Level Security policies in Supabase." };
        }

        revalidatePath('/profile');
        revalidatePath('/dashboard');
        
        return { success: true };
    } catch (e: any) {
        console.error("Unexpected error in updateAvatarAction:", e);
        return { success: false, error: "An unexpected server error occurred." };
    }
}
