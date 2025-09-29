
"use server";

import { smartContentFiltering } from "@/ai/flows/smart-content-filtering";
import { revalidatePath } from "next/cache";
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

// This is now a mock action as we are not persisting posts.
export async function createPostAction(formData: FormData): Promise<{ success: boolean, error?: string }> {
    const title = formData.get("title");
    const content = formData.get("content");

    if (!title || !content) {
        return { success: false, error: "Title and content are required." };
    }

    // No database interaction, just return success.
    // The client will handle adding the post to its local state.
    return { success: true };
}
