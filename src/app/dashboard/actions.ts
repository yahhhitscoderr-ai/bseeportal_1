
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

export async function createPostAction(formData: FormData) {
    // In a real app, this would save the post to the database.
    // For now, we'll just log it.
    console.log("Creating post with the following data:");
    console.log("Type:", formData.get("type"));
    console.log("Title:", formData.get("title"));
    console.log("Content:", formData.get("content"));

    // Revalidate the dashboard path to show the new post if it were saved to a DB
    revalidatePath('/dashboard');
}
