
"use server"

import { getMockStudentId } from "@/lib/data";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {
    
    // In a real app, you'd fetch from your database.
    const record = getMockStudentId(studentId);
    
    if (!record) {
        return { success: false, message: 'Student ID not found. Please check your input.' };
    }
    
    if (record.isRegistered) {
        return { success: false, message: 'This Student ID has already been used to register.' };
    }

    if (record.pin !== pin) {
        return { success: false, message: 'The PIN you entered is incorrect.' };
    }

    return { success: true };
}
