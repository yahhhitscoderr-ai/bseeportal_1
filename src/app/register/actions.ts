
"use server"

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Role } from "@/lib/types";

interface ValidationResult {
    success: boolean;
    message?: string;
    role?: Role;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {
    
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

    const { data: record, error } = await supabase
        .from('student_ids')
        .select('*')
        .eq('student_id', studentId)
        .single();
    
    if (error || !record) {
        return { success: false, message: 'Student ID not found. Please check your input.' };
    }
    
    if (record.is_registered) {
        return { success: false, message: 'This Student ID has already been used to register.' };
    }

    if (record.pin !== pin) {
        return { success: false, message: 'The PIN you entered is incorrect.' };
    }

    return { success: true, role: record.role };
}
