
"use server";

import { smartContentFiltering } from "@/ai/flows/smart-content-filtering";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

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

export async function createPostAction(formData: FormData) {
    const supabase = createServerActionClient({ cookies });

    const postData = {
        author_id: formData.get("authorId"),
        type: formData.get("type"),
        title: formData.get("title"),
        content: formData.get("content"),
    };

    const { error } = await supabase.from('posts').insert(postData);

    if (error) {
        console.error("Error creating post:", error);
        // You might want to return an error state here
        return;
    }
    
    // Revalidate the dashboard path to show the new post
    revalidatePath('/dashboard');
}
