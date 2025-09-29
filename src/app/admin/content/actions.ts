
"use server";

import { smartContentFiltering } from "@/ai/flows/smart-content-filtering";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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

export async function createPostAction(formData: FormData): Promise<{ success: boolean, error?: string }> {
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

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "User is not authenticated. Please log in to post." };
    }
     if (user.role !== 'admin' && user.role !== 'mayor') {
        return { success: false, error: "You do not have permission to create posts." };
    }

    const postData = {
        author_id: user.id,
        type: formData.get("type"),
        title: formData.get("title"),
        content: formData.get("content"),
    };

    const { error } = await supabase.from('posts').insert(postData);

    if (error) {
        console.error("Error creating post:", error);
        return { success: false, error: `Failed to create post: ${error.message}` };
    }
    
    revalidatePath('/dashboard');
    return { success: true };
}
