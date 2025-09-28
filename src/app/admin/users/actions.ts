
"use server";

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { StudentId, Role } from '@/lib/types';
import { cookies } from 'next/headers';
import { allRoles } from '@/lib/data';

const studentIdSchema = z.object({
  studentId: z.string().min(1, { message: 'Student ID cannot be empty.' }),
  pin: z.string().min(4, { message: 'PIN must be at least 4 characters.' }),
  // Role is removed as it's not in the student_ids table. It's part of the profiles table.
});

export async function createStudentIdAction(formData: FormData) {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const validatedFields = studentIdSchema.safeParse({
        studentId: formData.get('studentId'),
        pin: formData.get('pin'),
    });

    if (!validatedFields.success) {
        const error = validatedFields.error.flatten().fieldErrors;
        return { error: error.studentId?.[0] || error.pin?.[0] || "Invalid input." };
    }

    const { studentId, pin } = validatedFields.data;

    const { error } = await supabase
      .from('student_ids')
      .insert([
        { student_id: studentId, pin: pin, is_registered: false },
      ]);

    if (error) {
        if (error.code === '23505') { // Unique violation
            return { error: "This Student ID already exists." };
        }
        console.error("Error creating student ID:", error);
        return { error: `Database error: ${error.message}` };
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
        userName: id.user_name
        // Role is correctly fetched from profiles, not student_ids
    }));
    
    return { studentIds: mappedStudentIds };
}

export async function getAllUsersAction(): Promise<{ users?: any[], error?: string }> {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // Join with student_ids to get student_id for each profile
    const { data, error } = await supabase
        .from('profiles')
        .select(`
            *,
            student_ids (
                student_id
            )
        `);

    if (error) {
        console.error('Error fetching users:', error);
        return { error: 'Could not fetch users.' };
    }

    const users = data.map(profile => {
        // The result from the join will be an array, but it should only have one item
        // if the relationship is one-to-one (profiles.id to student_ids.user_id)
        const studentIdEntry = Array.isArray(profile.student_ids) ? profile.student_ids[0] : profile.student_ids;
        
        return {
            ...profile,
            student_id: studentIdEntry?.student_id || null
        }
    })


    return { users };
}

    