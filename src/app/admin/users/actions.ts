
"use server";

import { z } from 'zod';
import { Role } from '@/lib/types';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

const studentIdSchema = z.object({
  studentId: z.string().min(1, { message: 'Student ID cannot be empty.' }),
  pin: z.string().min(4, { message: 'PIN must be at least 4 characters.' }),
  role: z.custom<Role>((val) => typeof val === 'string' && val.length > 0, {
      message: "Role is required."
  })
});

export async function createStudentIdAction(formData: FormData) {
    const cookieStore = cookies();
    // Use service role key to bypass RLS for admin actions.
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!, 
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
                set(name: string, value: string, options) {
                    cookieStore.set(name, value, options)
                },
                remove(name: string, options) {
                    cookieStore.set(name, '', options)
                }
            },
        }
    );
    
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

    const { error } = await supabase.from('student_ids').insert([
        { student_id: studentId, pin, role, is_registered: false }
    ]);
    
    if (error) {
        if (error.code === '23505') { // Unique violation
            return { error: `Student ID "${studentId}" already exists.` };
        }
        console.error("Supabase error creating student ID:", error);
        return { error: "Failed to create student ID on the server." };
    }
    
    revalidatePath('/admin/users');
    return { studentId };
}


// This action combines student IDs and user profiles for the admin view.
export async function getCombinedUserAndStudentIdData(): Promise<{ data?: any[], error?: string }> {
    const cookieStore = cookies();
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
    );
    try {
        const { data: studentIds, error: studentIdsError } = await supabase
            .from('student_ids')
            .select('*')
            .order('student_id', { ascending: true });

        if (studentIdsError) throw studentIdsError;

        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, name, email, avatar_url, role, student_id');
        
        if (profilesError) throw profilesError;

        const profileMapByStudentId = new Map(profiles.map(p => [p.student_id, p]));

        const combinedData = studentIds.map(studentIdInfo => {
            const user = profileMapByStudentId.get(studentIdInfo.student_id);
            return {
                studentId: studentIdInfo.student_id, // map from db
                pin: studentIdInfo.pin,
                isRegistered: studentIdInfo.is_registered,
                role: studentIdInfo.role,
                user: user ? {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    avatarUrl: user.avatar_url,
                    role: user.role
                } : undefined,
            }
        });
        
        return { data: combinedData };
    } catch(err: any) {
        console.error("Error in getCombinedUserAndStudentIdData:", err);
        return { error: "Could not fetch user and student ID data from the database." };
    }
}

export async function updateUserRoleAction(userId: string, newRole: Role) {
  const cookieStore = cookies();
  // Use service role for updating roles as well to ensure permissions.
  const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
          cookies: {
              get(name: string) {
                  return cookieStore.get(name)?.value
              },
          },
      }
  );
  const { error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId);

  if (error) {
    console.error('Error updating role:', error);
    return { success: false, error: 'Failed to update role.' };
  }

  revalidatePath('/admin/users');
  return { success: true };
}
