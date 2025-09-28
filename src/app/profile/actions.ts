"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }) {
    const supabase = createClient();
    const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId);

    if (error) {
        console.error("Error updating avatar:", error);
        return { success: false, error: "Failed to update your avatar. Please try again." };
    }

    revalidatePath('/profile');
    return { success: true };
}

export async function uploadAvatarAction(formData: FormData): Promise<{success: boolean, error?: string, url?: string}> {
    const supabase = createClient();
    const file = formData.get('avatar') as File;
    const userId = formData.get('userId') as string;

    if (!file || !userId) {
        return { success: false, error: "Missing file or user ID." };
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

    if (uploadError) {
        console.error("Error uploading avatar:", uploadError);
        return { success: false, error: "Failed to upload avatar." };
    }
    
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    if (!data.publicUrl) {
         return { success: false, error: "Could not get public URL for avatar." };
    }

    return await updateAvatarAction({ userId, avatarUrl: data.publicUrl });
}
