
"use server";

import { createClient } from '@/lib/supabase/server';

export async function resendVerificationEmail(email: string): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();
  
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email,
  });

  if (error) {
    console.error("Error resending verification email:", error);
    if (error.message.includes('rate limit')) {
        return { success: false, error: "You've requested this too many times. Please try again later." };
    }
    return { success: false, error: "An unexpected error occurred while trying to resend the email." };
  }

  return { success: true };
}
