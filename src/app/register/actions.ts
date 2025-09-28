
"use server"

import { createClient } from "@/lib/supabase/server";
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

    return { success: true, role: data.role };
}

export async function markStudentIdAsRegistered(studentId: string, userId: string, name: string, email: string, role: Role): Promise<{ success: boolean; error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // 1. Create the user profile first. This is the most likely step to fail if data is bad.
    const { error: profileError } = await supabase
        .from('profiles')
        .insert({
            id: userId,
            email,
            name,
            avatar_url: `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
            role: role, // Default role
            student_id: studentId
        });
    
    if (profileError) {
        console.error("Error creating profile during registration:", profileError);
        // If profile creation fails, we should not proceed.
        return { success: false, error: "Could not create your user profile. Please contact support." };
    }


    // 2. If profile is created successfully, mark the student ID as registered
    const { error: studentIdError } = await supabase
        .from('student_ids')
        .update({ is_registered: true, user_id: userId, user_name: name })
        .eq('student_id', studentId);

    if (studentIdError) {
        console.error("Error marking student ID as registered:", studentIdError);
        // This is a serious issue as it can lead to data inconsistency.
        // In a real app, you might want to roll back the profile creation.
        // For now, we return an error to the user.
        return { success: false, error: "Could not finalize registration. Please contact support." };
    }

    return { success: true };
}
