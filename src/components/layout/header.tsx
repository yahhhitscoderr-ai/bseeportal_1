"use client"

import { Bell, Menu, Search } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { UserNav } from "./user-nav"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        {/* This button is now redundant because of bottom nav */}
        {/* <Button variant="outline" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button> */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search users..."
            className="pl-9 w-48 md:w-64 rounded-full"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="p-4">
              <h4 className="font-medium">Notifications</h4>
              <div className="mt-4 text-center text-sm text-muted-foreground">
                <p>No new notifications</p>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <UserNav />
      </div>
    </header>
  )
}
