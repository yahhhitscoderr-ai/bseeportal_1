import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { Post, User } from "@/lib/types"

async function getPostsAndUsers() {
    const cookieStore = cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { data: postsData, error: postsError } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
    if (postsError) {
        console.error("Error fetching posts:", postsError);
        return { posts: [], users: [] };
    }

    const authorIds = [...new Set(postsData.map(p => p.author_id))];
    
    const { data: usersData, error: usersError } = await supabase.from('profiles').select('*').in('id', authorIds);
    if(usersError) {
        console.error("Error fetching users:", usersError);
        return { posts: postsData, users: [] };
    }
    
    const users: User[] = usersData.map(u => ({
        id: u.id,
        name: u.full_name,
        email: '', // Not needed for post display
        avatarUrl: u.avatar_url,
        role: u.role,
        bio: u.bio,
        settings: { enableAiFilter: false }
    }));


    return { posts: postsData, users };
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
            const author = userMap.get(post.author_id)
            const postForCard: Post = {
              id: post.id,
              authorId: post.author_id,
              type: post.type,
              title: post.title,
              content: post.content,
              createdAt: post.created_at,
              dueDate: post.due_date,
              eventDate: post.event_date,
            }
            return <PostCard key={post.id} post={postForCard} author={author} />
          })}
        </div>
      </div>
    </AppShell>
  )
}
