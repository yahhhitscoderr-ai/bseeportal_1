'use client';
import { AppShell } from "@/components/layout/app-shell"
import { ProfileLayout } from "@/components/profile/profile-layout"
import { useAuth } from "@/lib/auth-context"

export default function ProfilePage() {
    const { user } = useAuth();
    
    // The AppShell handles the loading and null user states
    if (!user) return null;

    return (
        <AppShell>
            <ProfileLayout user={user} />
        </AppShell>
    )
}
