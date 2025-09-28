
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from 'next/headers';

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    
    const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId);

    if (error) {
        console.error("Error updating avatar:", error);
        return { success: false, error: "Failed to update your avatar. Please try again." };
    }

    revalidatePath('/profile');
    revalidatePath('/dashboard');
    
    return { success: true };
}

export async function uploadAvatarAction(formData: FormData): Promise<{success: boolean, error?: string, url?: string}> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    
    const file = formData.get('avatar') as File;
    const userId = formData.get('userId') as string;

    if (!file || !userId) {
        return { success: false, error: "Missing file or user ID." };
    }

    try {
        // Get user's student ID from their profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('student_id')
          .eq('id', userId)
          .single();

        if (profileError || !profileData?.student_id) {
            console.error('Error fetching student ID for avatar naming:', profileError);
            return { success: false, error: "Could not find student ID to name the avatar file." };
        }
        
        const studentId = profileData.student_id;
        const fileExt = file.name.split('.').pop();
        const fileName = `profile_${studentId}.${fileExt}`;
        const filePath = `${userId}/${fileName}`; // Store in a user-specific folder for security

        const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, file, { upsert: true }); // Use upsert to overwrite existing profile picture

        if (uploadError) {
            throw uploadError;
        }
        
        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        if (!urlData.publicUrl) {
             return { success: false, error: "Could not get public URL for avatar." };
        }
        
        const publicUrl = urlData.publicUrl;
        
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ avatar_url: publicUrl })
            .eq('id', userId);

        if (updateError) {
            throw updateError;
        }
        
        revalidatePath('/profile');
        revalidatePath('/dashboard');
        
        return { success: true, url: publicUrl };

    } catch (error: any) {
        console.error("Avatar Upload Server Action Failed:", error);
        return { success: false, error: `Upload failed: ${error.message}` };
    }
}
