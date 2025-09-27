import { AppShell } from "@/components/layout/app-shell";
import ChatLayout from "@/components/messenger/chat-layout";
import { User } from "@/lib/types";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

async function getUsers() {
    const cookieStore = cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { data: usersData, error: usersError } = await supabase.from('profiles').select('*');
    if(usersError) {
        console.error("Error fetching users:", usersError);
        return [];
    }
    
    const users: User[] = usersData.map(u => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        avatarUrl: u.avatar_url,
        role: u.role,
        bio: u.bio,
        settings: { enableAiFilter: u.enable_ai_filter || false }
    }));

    return users;
}


export default async function MessengerPage() {
  const users = await getUsers();
  return (
    <AppShell>
      <ChatLayout users={users} />
    </AppShell>
  );
}
