
"use server"

import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {
    const supabase = createClient(cookies());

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

export async function markStudentIdAsRegistered(studentId: string, userId: string, name: string, email: string) {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // 1. Create the user profile
    const { error: profileError } = await supabase
        .from('profiles')
        .insert({
            id: userId,
            email,
            name,
            avatar_url: `https://api.dicebear.com/6.x/initials/svg?seed=${name}`,
            role: 'representative',
            student_id: studentId
        });

    if (profileError) {
         console.error("Error creating profile during registration:", profileError);
         // This is a critical error, might want to handle it more gracefully
         return;
    }
    
    // 2. Update the student_ids table
    const { error: studentIdError } = await supabase
        .from('student_ids')
        .update({ is_registered: true, user_id: userId, user_name: name })
        .eq('student_id', studentId);

    if (studentIdError) {
        console.error("Error marking student ID as registered:", studentIdError);
        // This is a non-critical error for the user flow, but should be logged for debugging.
    }
}
