
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, MessageSquare, User, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"

interface NavItemProps {
  href: string
  label: string
  icon: React.ReactNode
}

export function BottomNav() {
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
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur-sm p-2 md:hidden z-20">
      <nav className="flex justify-around">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center w-full rounded-md p-2 transition-colors",
              pathname.startsWith(item.href) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
          >
            {item.icon}
            <span className="text-xs mt-1">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
