import { Post, User } from "@/lib/types"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Badge } from "../ui/badge"
import {
  Megaphone,
  Calendar,
  ClipboardCheck,
  Briefcase,
  BellRing,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface PostCardProps {
  post: Post
  author?: User
}

const postTypeDetails: Record<
  Post["type"],
  { icon: React.ElementType; label: string; color: string }
> = {
  announcement: {
    icon: Megaphone,
    label: "Announcement",
    color: "bg-blue-500",
  },
  event: { icon: Calendar, label: "Event", color: "bg-purple-500" },
  assignment: {
    icon: ClipboardCheck,
    label: "Assignment",
    color: "bg-orange-500",
  },
  project: { icon: Briefcase, label: "Project", color: "bg-green-500" },
  reminder: { icon: BellRing, label: "Reminder", color: "bg-yellow-500" },
}

export function PostCard({ post, author }: PostCardProps) {
  const details = postTypeDetails[post.type]
  const Icon = details.icon

  const getInitials = (name: string) => {
    const names = name.split(' ')
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2)
  }

  return (
    <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-start gap-4 p-6 bg-card/50">
        <div
          className={`flex items-center justify-center h-12 w-12 rounded-lg ${details.color}`}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-headline">{post.title}</CardTitle>
            <Badge variant="secondary">{details.label}</Badge>
          </div>
          <CardDescription className="flex items-center gap-2 mt-1">
            <Avatar className="h-6 w-6">
                <AvatarImage src={author?.avatarUrl} alt={author?.name} />
                <AvatarFallback>{author ? getInitials(author.name) : 'U'}</AvatarFallback>
            </Avatar>
            <span>{author?.name || "Unknown Author"}</span>
            <span className="text-xs text-muted-foreground">
              &middot; {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <p className="text-sm text-foreground/80">{post.content}</p>
      </CardContent>
      {(post.dueDate || post.eventDate) && (
        <CardFooter className="bg-muted/50 p-4 border-t">
          {post.dueDate && (
            <p className="text-sm font-medium">
              <span className="text-muted-foreground">Due Date: </span>
              {new Date(post.dueDate).toLocaleDateString()}
            </p>
          )}
          {post.eventDate && (
            <p className="text-sm font-medium">
              <span className="text-muted-foreground">Event Date: </span>
              {new Date(post.eventDate).toLocaleDateString()}
            </p>
          )}
        </CardFooter>
      )}
    </Card>
  )
}
