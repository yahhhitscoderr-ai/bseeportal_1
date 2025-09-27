"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { User } from "@/lib/types"
import { SendHorizonal, Smile } from "lucide-react"
import React from "react"
import { RoleBadge } from "../shared/role-badge"

const getInitials = (name: string) => {
    const names = name.split(' ')
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2)
}

export default function ChatLayout({ users }: { users: User[] }) {
  const [selectedUser, setSelectedUser] = React.useState<User | null>(users[0])

  return (
    <div className="h-[calc(100vh-10rem)]">
      <Card className="h-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
        <div className="md:col-span-1 lg:col-span-1 border-r h-full flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-xl font-bold font-headline">Messenger</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition-colors ${selectedUser?.id === user.id ? 'bg-primary/10' : 'hover:bg-muted'}`}
                >
                  <Avatar>
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-muted-foreground truncate">Hey! How are you?</p>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
        <div className="md:col-span-2 lg:col-span-3 flex flex-col h-full">
          {selectedUser ? (
             <>
              <div className="p-4 border-b flex items-center gap-4">
                 <Avatar>
                    <AvatarImage src={selectedUser.avatarUrl} alt={selectedUser.name} />
                    <AvatarFallback>{getInitials(selectedUser.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{selectedUser.name}</h3>
                    <RoleBadge role={selectedUser.role} />
                  </div>
              </div>
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-6">
                    <p className="text-center text-muted-foreground text-sm">This is the start of your conversation with {selectedUser.name}</p>
                    <div className="flex items-end gap-3">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={selectedUser.avatarUrl} alt={selectedUser.name} />
                            <AvatarFallback>{getInitials(selectedUser.name)}</AvatarFallback>
                        </Avatar>
                        <div className="bg-muted p-3 rounded-lg rounded-bl-none max-w-xs">
                            <p className="text-sm">Hey! How are you?</p>
                        </div>
                    </div>
                     <div className="flex items-end gap-3 justify-end">
                        <div className="bg-primary text-primary-foreground p-3 rounded-lg rounded-br-none max-w-xs">
                            <p className="text-sm">I'm doing great, thanks for asking! How about you?</p>
                        </div>
                    </div>
                </div>
              </ScrollArea>
              <div className="p-4 border-t bg-background">
                <div className="relative">
                  <Input placeholder="Type a message..." className="pr-24" />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                     <Button variant="ghost" size="icon">
                        <Smile className="h-5 w-5 text-muted-foreground" />
                    </Button>
                    <Button size="icon">
                        <SendHorizonal className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
