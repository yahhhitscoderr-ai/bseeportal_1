import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { posts, users } from "@/lib/data"

export default function DashboardPage() {
  const userMap = new Map(users.map((user) => [user.id, user]))

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold font-headline mb-6">News Feed</h1>
        <div className="space-y-6">
          {posts.map((post) => {
            const author = userMap.get(post.authorId)
            return <PostCard key={post.id} post={post} author={author} />
          })}
        </div>
      </div>
    </AppShell>
  )
}
