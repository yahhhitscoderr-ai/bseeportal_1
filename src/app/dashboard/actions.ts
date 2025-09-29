
"use server";

import { smartContentFiltering } from "@/ai/flows/smart-content-filtering";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerClient } from '@supabase/ssr';
import { cookies } from "next/headers";
import { PostType } from "@/lib/types";

const complianceSchema = z.object({
  content: z.string().min(10, { message: "Content must be at least 10 characters." }),
});

export interface ComplianceState {
  errors?: {
    content?: string[];
  };
  complianceResult?: {
    isCompliant: boolean;
    reason?: string;
  } | null;
  message?: string | null;
}

export async function checkContentCompliance(
  prevState: ComplianceState,
  formData: FormData
): Promise<ComplianceState> {
  const validatedFields = complianceSchema.safeParse({
    content: formData.get("content"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      complianceResult: null,
    };
  }

  try {
    const result = await smartContentFiltering({ content: validatedFields.data.content });
    return {
      errors: {},
      complianceResult: result,
      message: "Compliance check successful.",
    };
  } catch (error) {
    console.error("AI compliance check failed:", error);
    return {
      errors: {},
      complianceResult: null,
      message: "Failed to check content compliance. The AI service may be unavailable.",
    };
  }
}

export async function createPostAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
                set(name: string, value: string, options: any) {
                    try {
                        cookieStore.set({ name, value, ...options });
                    } catch (error) {
                        // The `set` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
                remove(name: string, options: any) {
                    try {
                        cookieStore.set({ name, value: '', ...options });
                    } catch (error) {
                        // The `delete` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        console.error("Authentication error in createPostAction:", authError);
        return { success: false, error: "User is not authenticated. Please log in to post." };
    }
    
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as PostType;

    if (!title || !content || !type) {
        return { success: false, error: "Title, content, and type are required." };
    }

    const { error: insertError } = await supabase.from('posts').insert({
        author_id: user.id,
        title,
        content,
        type,
    });
    
    if (insertError) {
        console.error("Error inserting post:", insertError);
        return { success: false, error: "Could not save the post to the database." };
    }

    revalidatePath('/dashboard');
    return { success: true };
}
