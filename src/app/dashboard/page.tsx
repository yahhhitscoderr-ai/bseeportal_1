
"use client";

import { AppShell } from "@/components/layout/app-shell"
import { PostCard } from "@/components/feed/post-card"
import { Post, User } from "@/lib/types"
import { CreatePostForm } from "@/components/feed/create-post-form"
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";


function NewsFeed({ posts, user }: { posts: (Post & { author: User })[], user: User | null }) {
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
                <PostCard key={post.id} post={post} author={post.author} />
            ))}
        </div>
    )
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<(Post & { author: User })[]>([]);

  const handleNewPost = (post: Omit<Post, 'id' | 'createdAt' | 'authorId'>) => {
    if (!user) return;
    
    const newPost: Post & { author: User } = {
        ...post,
        id: new Date().toISOString(), // Temporary unique ID
        createdAt: new Date().toISOString(),
        authorId: user.id,
        author: user,
    };

    setPosts(prevPosts => [newPost, ...prevPosts]);
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold font-headline mb-6">News Feed</h1>
        
        <div className="mb-8">
            <CreatePostForm onNewPost={handleNewPost} />
        </div>
        
        <NewsFeed posts={posts} user={user} />

      </div>
    </AppShell>
  )
}
