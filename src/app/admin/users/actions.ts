
"use server";

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { StudentId, Role } from '@/lib/types';
import { cookies } from 'next/headers';
import { allRoles } from '@/lib/data';

const studentIdSchema = z.object({
  studentId: z.string().min(1, { message: 'Student ID cannot be empty.' }),
  pin: z.string().min(4, { message: 'PIN must be at least 4 characters.' }),
  role: z.enum(allRoles),
});

export async function createStudentIdAction(formData: FormData) {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const validatedFields = studentIdSchema.safeParse({
        studentId: formData.get('studentId'),
        pin: formData.get('pin'),
        role: formData.get('role'),
    });

    if (!validatedFields.success) {
        const error = validatedFields.error.flatten().fieldErrors;
        return { error: error.studentId?.[0] || error.pin?.[0] || error.role?.[0] || "Invalid input." };
    }

    const { studentId, pin, role } = validatedFields.data;

    const { error } = await supabase
      .from('student_ids')
      .insert([
        { student_id: studentId, pin: pin, is_registered: false, role: role },
      ]);

    if (error) {
        if (error.code === '23505') { // Unique violation
            return { error: "This Student ID already exists." };
        }
        console.error("Error creating student ID:", error);
        return { error: "An unexpected error occurred. Please try again." };
    }

    return { studentId };
}

export async function getStudentIdsAction(): Promise<{ studentIds?: StudentId[], error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const { data: studentIdsData, error: studentIdsError } = await supabase.from('student_ids').select('*').order('student_id');

    if (studentIdsError) {
        console.error('Error fetching student IDs from server action:', studentIdsError);
        return { error: "Could not fetch student IDs. Please check database permissions and RLS policies." };
    }
    
    const mappedStudentIds: StudentId[] = studentIdsData.map(id => ({
        studentId: id.student_id,
        pin: id.pin,
        isRegistered: id.is_registered,
        userId: id.user_id,
        userName: id.user_name,
        role: id.role
    }));
    
    return { studentIds: mappedStudentIds };
}

export async function getAllUsersAction(): Promise<{ users?: any[], error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { data, error } = await supabase.from('profiles').select('*');

    if (error) {
        console.error('Error fetching users:', error);
        return { error: 'Could not fetch users.' };
    }
    return { users: data };
}
