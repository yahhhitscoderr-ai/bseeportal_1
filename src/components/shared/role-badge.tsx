import { Badge } from "@/components/ui/badge"
import { Role } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  Crown,
  UserCheck,
  Clipboard,
  Shield,
  Megaphone,
  ShieldAlert,
  Briefcase,
  Heart,
  Diamond,
  Users,
  UserCog,
  GraduationCap
} from "lucide-react"

const roleDetails: Record<Role, { icon: React.ElementType, className: string }> = {
  admin: { icon: UserCog, className: "bg-red-500 text-white" },
  mayor: { icon: Crown, className: "bg-yellow-500 text-white" },
  'vice mayor': { icon: UserCheck, className: "bg-blue-500 text-white" },
  secretary: { icon: Clipboard, className: "bg-green-500 text-white" },
  auditor: { icon: Shield, className: "bg-indigo-500 text-white" },
  pio: { icon: Megaphone, className: "bg-purple-500 text-white" },
  'sergeant-at-arms': { icon: ShieldAlert, className: "bg-gray-700 text-white" },
  'business manager': { icon: Briefcase, className: "bg-teal-500 text-white" },
  muse: { icon: Heart, className: "bg-pink-500 text-white" },
  escort: { icon: Diamond, className: "bg-cyan-500 text-white" },
  representative: { icon: Users, className: "bg-orange-500 text-white" },
  student: { icon: GraduationCap, className: "bg-sky-500 text-white" },
}

interface RoleBadgeProps {
  role: Role
  className?: string
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const details = roleDetails[role] || { icon: Users, className: "bg-gray-400 text-white" };
  const Icon = details.icon;

  return (
    <Badge className={cn("capitalize gap-1.5 pl-2 pr-3", details.className, className)}>
      <Icon className="h-3.5 w-3.5" />
      <span>{role}</span>
    </Badge>
  )
}
