
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Bell,
  MessageSquare,
  LayoutDashboard,
  User,
  Settings,
  Shield,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Logo } from "../shared/logo"
import { useAuth } from "@/lib/auth-context"

interface NavItemProps {
  href: string
  label: string
  icon: React.ReactNode
}

export function MainSidebar() {
  const { user } = useAuth()
  const pathname = usePathname()

  const navItems: NavItemProps[] = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/messenger", label: "Messenger", icon: <MessageSquare className="h-5 w-5" /> },
    { href: "/profile", label: "Profile", icon: <User className="h-5 w-5" /> },
  ]
  
  if (user?.role === 'admin' || user?.role === 'mayor') {
    navItems.push({ href: "/admin", label: "Admin", icon: <Shield className="h-5 w-5" /> })
  }

  return (
    <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col border-r bg-card md:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Logo />
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "justify-start gap-3",
              pathname.startsWith(item.href) ? "bg-primary/10 text-primary" : ""
            )}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}
