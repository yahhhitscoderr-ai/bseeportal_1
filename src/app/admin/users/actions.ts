
"use server";

import { z } from 'zod';
import { Role } from '@/lib/types';
import { getAllMockStudentIds, getAllMockUsers, getMockUserByEmail } from '@/lib/data';
import { User, StudentId } from '@/lib/types';


const studentIdSchema = z.object({
  studentId: z.string().min(1, { message: 'Student ID cannot be empty.' }),
  pin: z.string().min(4, { message: 'PIN must be at least 4 characters.' }),
});

export async function createStudentIdAction(formData: FormData) {
    const validatedFields = studentIdSchema.safeParse({
        studentId: formData.get('studentId'),
        pin: formData.get('pin'),
    });

    if (!validatedFields.success) {
        const error = validatedFields.error.flatten().fieldErrors;
        return { error: error.studentId?.[0] || error.pin?.[0] || "Invalid input." };
    }

    const { studentId } = validatedFields.data;

    // In a real app, this would save to a 'student_ids' table.
    // For now, we'll just log it and simulate success.
    console.log("Simulating creation of Student ID:", validatedFields.data);

    return { studentId };
}


// This action combines student IDs and user profiles for the admin view.
export async function getCombinedUserAndStudentIdData(): Promise<{ data?: (StudentId & { user?: User })[], error?: string }> {
    try {
        console.log("Fetching mock users and student IDs for admin panel.");
        const studentIds = getAllMockStudentIds();
        const users = getAllMockUsers();

        const userMapByStudentId = new Map(users.map(u => [u.studentId, u]));

        const combinedData = studentIds.map(studentIdInfo => {
            const user = userMapByStudentId.get(studentIdInfo.studentId);
            return {
                ...studentIdInfo,
                user: user
            }
        });

        return { data: combinedData };
    } catch(err) {
        console.error("Error in getCombinedUserAndStudentIdData:", err);
        return { error: "Could not fetch user and student ID data." };
    }
}
