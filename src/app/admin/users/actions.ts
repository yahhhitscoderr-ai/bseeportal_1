
"use server";

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { z } from 'zod';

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
        return { error: validatedFields.error.flatten().fieldErrors.studentId?.[0] || validatedFields.error.flatten().fieldErrors.pin?.[0] };
    }

    const { studentId, pin } = validatedFields.data;

    const cookieStore = cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { error } = await supabase.from('student_ids').insert({
        student_id: studentId,
        pin: pin,
        is_registered: false
    });

    if (error) {
        console.error("Error creating student ID:", error);
        if (error.code === '23505') { // Postgres unique violation
            return { error: "This Student ID already exists." };
        }
         if (error.code === '42501') { // RLS violation
            return { error: "Permission denied. Check your Row Level Security policies in Supabase for the 'student_ids' table to allow inserts by admins." };
        }
        return { error: "A database error occurred." };
    }

    return { studentId };
}
