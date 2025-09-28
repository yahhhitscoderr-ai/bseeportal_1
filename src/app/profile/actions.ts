
"use server";

import { revalidatePath } from "next/cache";
import { getMockUserById, users } from "@/lib/data";

export async function updateAvatarAction({ userId, avatarUrl }: { userId: string, avatarUrl: string }): Promise<{ success: boolean; error?: string }> {
    // This is a MOCK action. In a real application, you would make an API call
    // to your backend to update the user's avatar URL in the database.
    console.log(`MOCK: Updating avatar for userId: ${userId} to ${avatarUrl}`);

    try {
        // Find the user in our mock data array and update them.
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return { success: false, error: "User not found in mock data." };
        }

        users[userIndex].avatarUrl = avatarUrl;
        
        console.log("MOCK: User avatar updated successfully.");

        revalidatePath('/profile');
        revalidatePath('/dashboard'); // Revalidate dashboard to show new avatar in header
        revalidatePath('/messenger'); // Revalidate messenger
        
        return { success: true };
    } catch (e: any) {
        console.error("Unexpected error in updateAvatarAction (mock):", e);
        return { success: false, error: "An unexpected server error occurred during mock update." };
    }
}
