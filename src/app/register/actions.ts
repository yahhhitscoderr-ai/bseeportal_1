
"use server"

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {

    const cookieStore = cookies()
    // Use the service_role key to bypass RLS for this server-side validation
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { data, error } = await supabase
        .from('student_ids')
        .select('*')
        .eq('student_id', studentId)
        .single();

    if (error || !data) {
        console.error("Student ID validation error:", error);
        return { success: false, message: 'Student ID not found. Please check your input.' };
    }
    
    if (data.is_registered) {
        return { success: false, message: 'This Student ID has already been used to register.' };
    }

    if (data.pin !== pin) {
        return { success: false, message: 'The PIN you entered is incorrect.' };
    }

    return { success: true };
}
