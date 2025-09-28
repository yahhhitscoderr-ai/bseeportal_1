

"use server"

import { studentIds as mockStudentIds } from "@/lib/data";

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {

    const foundId = mockStudentIds.find(id => id.studentId === studentId);

    if (!foundId) {
        return { success: false, message: 'Student ID not found. Please check your input.' };
    }
    
    if (foundId.isRegistered) {
        return { success: false, message: 'This Student ID has already been used to register.' };
    }

    if (foundId.pin !== pin) {
        return { success: false, message: 'The PIN you entered is incorrect.' };
    }

    return { success: true };
}
