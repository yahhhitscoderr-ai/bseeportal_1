
"use server"

import { createClient } from "@/lib/supabase/server";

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

export async function markStudentIdAsRegistered(studentId: string, userId: string, name: string) {
    const supabase = createClient();
    
    // Update the student_ids table
    const { error: studentIdError } = await supabase
        .from('student_ids')
        .update({ is_registered: true, user_id: userId, user_name: name })
        .eq('student_id', studentId);

    if (studentIdError) {
        console.error("Error marking student ID as registered:", studentIdError);
        // This is a non-critical error for the user flow, but should be logged for debugging.
    }

    // Update the profiles table with the student_id
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ student_id: studentId })
        .eq('id', userId);

    if (profileError) {
        console.error("Error updating profile with student ID:", profileError);
    }
}
