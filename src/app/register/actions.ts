
"use server"

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { Role } from "@/lib/types";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const { data, error } = await supabase
        .from('student_ids')
        .select('*')
        .eq('student_id', studentId)
        .single();
    
    if (error || !data) {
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

export async function markStudentIdAsRegistered(studentId: string, userId: string, name: string): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const { error } = await supabase
        .from('student_ids')
        .update({ is_registered: true, user_id: userId, user_name: name })
        .eq('student_id', studentId);

    if (error) {
        console.error("Error marking student ID as registered:", error);
        return { success: false, error: "Could not finalize registration by updating the student ID record. Please contact support." };
    }

    return { success: true };
}
