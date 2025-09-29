
import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { Post, User } from "@/lib/types"
import { CreatePostForm } from "@/components/feed/create-post-form"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

type PostWithAuthor = Post & { author: Pick<User, 'name' | 'avatarUrl'> };

async function getPostsWithAuthors(): Promise<PostWithAuthor[]> {
    const supabase = createServerComponentClient({ cookies });
    
    // Corrected the select query to properly reference the profiles table
    // through the author_id foreign key.
    const { data, error } = await supabase
        .from('posts')
        .select(`
            id,
            author_id,
            type,
            title,
            content,
            created_at,
            due_date,
            event_date,
            profiles (
                name,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching posts:", error.message);
        return [];
    }

    // Transform the data to match the PostWithAuthor type structure
    return data.map((post: any) => ({
        id: post.id,
        authorId: post.author_id,
        type: post.type,
        title: post.title,
        content: post.content,
        createdAt: post.created_at,
        dueDate: post.due_date,
        eventDate: post.event_date,
        author: {
            name: post.profiles.name,
            avatarUrl: post.profiles.avatar_url
        }
    }));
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
    const posts = await getPostsWithAuthors();

    if (posts.length === 0) {
        return (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <h3 className="text-xl font-medium">No posts yet</h3>
                <p className="text-muted-foreground">Be the first to share something with the community!</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {posts.map((post) => {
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
                // The author data is now nested directly in the post object
                const authorForCard: User = {
                    id: post.authorId,
                    name: post.author.name,
                    avatarUrl: post.author.avatarUrl,
                    // Fill in other required fields for User type if necessary, or adjust type
                    email: '',
                    role: 'student',
                    bio: '',
                    settings: { enableAiFilter: false }
                }
                return <PostCard key={post.id} post={postForCard} author={authorForCard} />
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
