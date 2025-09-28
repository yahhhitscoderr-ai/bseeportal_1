
import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { Post, User } from "@/lib/types"
import { posts as mockPosts, users as mockUsers } from "@/lib/data"

async function getPostsAndUsers() {
    // This is a mock implementation since we moved to Firebase
    // and don't have a database for posts and users yet.
    return { posts: mockPosts, users: mockUsers };
}


export default async function DashboardPage() {
  const { posts, users } = await getPostsAndUsers();
  const userMap = new Map(users.map((user) => [user.id, user]))

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold font-headline mb-6">News Feed</h1>
        <div className="space-y-6">
          {posts.map((post: any) => {
            const author = userMap.get(post.authorId)
            const postForCard: Post = {
              id: post.id,
              authorId: post.authorId,
              type: post.type,
              title: post.title,
              content: post.content,
              createdAt: post.createdAt,
              dueDate: post.dueDate,
              eventDate: post.eventDate,
            }
            return <PostCard key={post.id} post={postForCard} author={author} />
          })}
        </div>
      </div>
    </AppShell>
  )
}
