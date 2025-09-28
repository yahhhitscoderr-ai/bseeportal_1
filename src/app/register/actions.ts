
"use server"

import { createClient } from "@/lib/supabase/server";
import { User } from "@/lib/types";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {
    const supabase = createClient();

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

export async function markStudentIdAsRegistered(studentId: string, user: User) {
    const supabase = createClient();
    
    // Update the student_ids table to mark it as registered and link it to the new user's ID and name.
    const { error } = await supabase
        .from('student_ids')
        .update({ is_registered: true, user_id: user.id, user_name: user.name })
        .eq('student_id', studentId);

    if (error) {
        console.error("Error marking student ID as registered:", error);
        // This is a non-critical error for the user flow, but should be logged for debugging.
    }
}
