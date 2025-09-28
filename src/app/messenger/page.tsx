
import { AppShell } from "@/components/layout/app-shell";
import ChatLayout from "@/components/messenger/chat-layout";
import { User } from "@/lib/types";
import { users as mockUsers } from "@/lib/data";

async function getUsers() {
    // This is a mock implementation since we moved to Firebase
    return mockUsers;
}


export default async function MessengerPage() {
  const users = await getUsers();
  return (
    <AppShell>
      <ChatLayout users={users} />
    </AppShell>
  );
}
