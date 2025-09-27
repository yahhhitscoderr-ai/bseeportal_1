import { AppShell } from "@/components/layout/app-shell";
import ChatLayout from "@/components/messenger/chat-layout";
import { users } from "@/lib/data";

export default function MessengerPage() {
  return (
    <AppShell>
      <ChatLayout users={users} />
    </AppShell>
  );
}
