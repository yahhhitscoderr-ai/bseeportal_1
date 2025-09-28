
"use server"

import { studentIds as localStudentIds } from '@/lib/data';

interface ValidationResult {
    success: boolean;
    message?: string;
}

export async function validateStudentId(
    { studentId, pin }: { studentId: string, pin: string }
): Promise<ValidationResult> {

    const data = localStudentIds.find(id => id.studentId === studentId);

    if (!data) {
        return { success: false, message: 'Student ID not found.' };
    }
    
    if (data.isRegistered) {
        return { success: false, message: 'This Student ID has already been used to register.' };
    }

    if (data.pin !== pin) {
        return { success: false, message: 'The PIN you entered is incorrect.' };
    }

    return { success: true };
}
