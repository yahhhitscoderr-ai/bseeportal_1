
"use server";

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const studentIdSchema = z.object({
  studentId: z.string().min(1, { message: 'Student ID cannot be empty.' }),
  pin: z.string().min(4, { message: 'PIN must be at least 4 characters.' }),
});

export async function createStudentIdAction(formData: FormData) {
    const supabase = createClient();

    const validatedFields = studentIdSchema.safeParse({
        studentId: formData.get('studentId'),
        pin: formData.get('pin'),
    });

    if (!validatedFields.success) {
        return { error: validatedFields.error.flatten().fieldErrors.studentId?.[0] || validatedFields.error.flatten().fieldErrors.pin?.[0] };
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
        return { error: "An unexpected error occurred. Please try again." };
    }

    return { studentId };
}
