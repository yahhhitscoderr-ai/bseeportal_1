
"use server";

import { createServerClient } from "@supabase/ssr";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    try {
        const { error } = await supabase
            .from('profiles')
            .update({ avatar_url: avatarUrl })
            .eq('id', userId);

        if (error) {
            console.error("Error updating avatar in Supabase:", error);
            throw new Error("Failed to update avatar in the database.");
        }

        revalidatePath('/profile');
        revalidatePath('/dashboard');
        revalidatePath('/messenger');
        
        return { success: true };
    } catch (e: any) {
        console.error("Unexpected error in updateAvatarAction:", e);
        return { success: false, error: e.message || "An unexpected server error occurred." };
    }
}
