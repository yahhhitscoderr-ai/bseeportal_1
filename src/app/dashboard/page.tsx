
import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { Post, User } from "@/lib/types"
import { posts as mockPosts, users as mockUsers } from "@/lib/data"
import { CreatePostForm } from "@/components/feed/create-post-form"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

async function getPostsAndUsers() {
    // This is a mock implementation.
    // In a real app, you would fetch this from your database.
    return { posts: mockPosts, users: mockUsers };
}

function PostSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
    )
}

async function NewsFeed() {
    const { posts, users } = await getPostsAndUsers();
    const userMap = new Map(users.map((user) => [user.id, user]))

    if (posts.length === 0) {
        return (
            <div className="text-center py-12">
                <h3 className="text-xl font-medium">No posts yet</h3>
                <p className="text-muted-foreground">Be the first to share something with the community!</p>
            </div>
        )
    }

    return (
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
    )
}

export default async function DashboardPage() {
  return (
    <AppShell>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold font-headline mb-6">News Feed</h1>
        
        <div className="mb-8">
            <CreatePostForm />
        </div>
        
        <Suspense fallback={<PostSkeleton />}>
            <NewsFeed />
        </Suspense>

      </div>
    </AppShell>
  )
}
