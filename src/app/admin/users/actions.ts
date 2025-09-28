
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

    // 1. Fetch all profiles
    const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

    if (profilesError) {
        console.error('Error fetching users (profiles):', profilesError);
        return { error: 'Could not fetch user profiles.' };
    }

    // 2. Fetch all student IDs
    const { data: studentIdsData, error: studentIdsError } = await supabase
        .from('student_ids')
        .select('user_id, student_id');
        
    if (studentIdsError) {
        console.error('Error fetching student IDs for user join:', studentIdsError);
        return { error: 'Could not fetch student ID data.' };
    }

    // 3. Create a map for easy lookup
    const studentIdMap = new Map(studentIdsData.map(sid => [sid.user_id, sid.student_id]));

    // 4. Combine the data
    const users = profilesData.map(profile => ({
        ...profile,
        student_id: studentIdMap.get(profile.id) || null
    }));

    return { users };
}
