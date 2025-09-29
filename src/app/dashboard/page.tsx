
import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { Post, User } from "@/lib/types"
import { CreatePostForm } from "@/components/feed/create-post-form"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

async function getPostsWithAuthors(): Promise<(Post & { author: User | null })[]> {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            *,
            author:profiles!author_id (
                id,
                name,
                email,
                avatar_url,
                role
            )
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching posts:", error.message);
        return [];
    }

    if (!posts) {
        return [];
    }

    // The Supabase query now returns the author profile directly.
    // We just need to map it to our 'User' type.
    const postsWithAuthors = posts.map(post => ({
        ...post,
        authorId: post.author_id,
        // The join result might be an array or an object depending on the relationship.
        // Assuming it's an object because of the foreign key.
        author: Array.isArray(post.author) ? post.author[0] : post.author,
        // map Supabase's snake_case to our camelCase if needed
        avatarUrl: post.author?.avatar_url,
        createdAt: post.created_at,
    }));

    return postsWithAuthors as unknown as (Post & { author: User | null })[];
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
            {posts.map((post) => (
                <PostCard key={post.id} post={post} author={post.author || undefined} />
            ))}
        </div>
    )
}

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold font-headline mb-6">News Feed</h1>
        
        <div className="mb-8">
            <CreatePostForm />
        </div>
        
        <NewsFeed />

      </div>
    </AppShell>
  )
}
