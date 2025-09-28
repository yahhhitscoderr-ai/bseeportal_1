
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
    revalidatePath('/dashboard'); // Revalidate other pages where avatar might be shown
    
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

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    try {
        // Attempt to upload the file to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(fileName, file);

        if (uploadError) {
            // This will catch storage-specific errors, like policy violations
            throw uploadError;
        }
        
        // Get the public URL for the newly uploaded file
        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        if (!urlData.publicUrl) {
             return { success: false, error: "Could not get public URL for avatar." };
        }
        
        const publicUrl = urlData.publicUrl;
        
        // Update the user's profile with the new avatar URL
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ avatar_url: publicUrl })
            .eq('id', userId);

        if (updateError) {
            throw updateError;
        }
        
        // Revalidate paths to show the new avatar immediately
        revalidatePath('/profile');
        revalidatePath('/dashboard');
        
        return { success: true, url: publicUrl };

    } catch (error: any) {
        console.error("Avatar Upload Server Action Failed:", error);
        // Return a serializable, user-friendly error message
        return { success: false, error: `Upload failed: ${error.message}` };
    }
}
