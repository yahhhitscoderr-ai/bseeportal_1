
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
            console.error("Error updating avatar:", error);
            return { success: false, error: error.message };
        }

        revalidatePath('/profile');
        revalidatePath('/dashboard');
        
        return { success: true };
    } catch (e: any) {
        console.error("Unexpected error in updateAvatarAction:", e);
        return { success: false, error: "An unexpected server error occurred." };
    }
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
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('student_id')
          .eq('id', userId)
          .single();

        if (profileError || !profileData?.student_id) {
            const errorMessage = "Could not find student ID to name the avatar file.";
            console.error(errorMessage, profileError);
            return { success: false, error: errorMessage };
        }
        
        const studentId = profileData.student_id;
        const fileExt = file.name.split('.').pop();
        const fileName = `profile_${studentId}.${fileExt}`;
        const filePath = `${userId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, file, { upsert: true });

        if (uploadError) {
            console.error("Supabase upload error:", uploadError);
            return { success: false, error: uploadError.message };
        }
        
        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);
        
        const publicUrl = urlData.publicUrl;

        if (!publicUrl) {
            return { success: false, error: "Could not get public URL for avatar." };
        }
        
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ avatar_url: publicUrl })
            .eq('id', userId);

        if (updateError) {
            console.error("Error updating profile with new avatar URL:", updateError);
            return { success: false, error: updateError.message };
        }
        
        revalidatePath('/profile');
        revalidatePath('/dashboard');
        
        return { success: true, url: publicUrl };

    } catch (e: any) {
        console.error("Avatar Upload Server Action Failed:", e);
        return { success: false, error: `Upload failed: ${e.message}` };
    }
}
