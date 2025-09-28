
"use client"

import { useState, useEffect } from 'react';
import { allRoles } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, User, StudentId } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { useAuth } from '@/lib/auth-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { createStudentIdAction } from './actions';

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [studentIds, setStudentIds] = useState<StudentId[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingStudentIds, setLoadingStudentIds] = useState(true);
  const { toast } = useToast();
  const { supabase } = useAuth();

  useEffect(() => {
    async function fetchInitialData() {
        if (!supabase) return;

        // Fetch Users
        setLoadingUsers(true);
        const { data: usersData, error: usersError } = await supabase.from('profiles').select('*');
        if (usersError) {
            console.error('Error fetching users:', usersError);
            toast({ title: "Error", description: "Could not fetch users. Check your RLS policies on the 'profiles' table.", variant: "destructive" });
        } else {
            const mappedUsers: User[] = usersData.map(u => ({
                id: u.id,
                name: u.full_name,
                email: u.email,
                avatarUrl: u.avatar_url,
                role: u.role,
                bio: u.bio || '',
                settings: { enableAiFilter: u.enable_ai_filter || false },
            }));
            setUsers(mappedUsers);
        }
        setLoadingUsers(false);

        // Fetch Student IDs
        setLoadingStudentIds(true);
        const { data: studentIdsData, error: studentIdsError } = await supabase.from('student_ids').select('*').order('student_id');
        if(studentIdsError) {
            console.error('Error fetching student IDs:', studentIdsError);
            toast({ title: "Error", description: "Could not fetch student IDs. You may need to enable Row Level Security (RLS) for the 'student_ids' table.", variant: "destructive", duration: 10000 });
        } else {
            const mappedStudentIds: StudentId[] = studentIdsData.map(id => ({
                studentId: id.student_id,
                pin: id.pin,
                isRegistered: id.is_registered,
            }));
            setStudentIds(mappedStudentIds);
        }
        setLoadingStudentIds(false);
    }

    fetchInitialData();
  }, [supabase, toast]);

  const handleCreateStudentId = async (formData: FormData) => {
    const result = await createStudentIdAction(formData);

    if (result.error) {
      toast({
        title: "Error creating Student ID",
        description: result.error,
        variant: "destructive"
      });
    } else {
      toast({
        title: "Student ID Created",
        description: `Successfully created ID: ${result.studentId}`
      });
      // Refresh list
      const { data, error } = await supabase!.from('student_ids').select('*').order('student_id');
      if (!error && data) {
         setStudentIds(data.map(id => ({ studentId: id.student_id, pin: id.pin, isRegistered: id.is_registered })));
      }
    }
  };


  const handleRoleChange = async (userId: string, newRole: Role) => {
    if(!supabase) return;

    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if(error){
        toast({
            title: "Error updating role",
            description: "You may need to configure RLS policies on the 'profiles' table in Supabase.",
            variant: "destructive"
        });
    } else {
        setUsers(currentUsers =>
          currentUsers.map(user =>
            user.id === userId ? { ...user, role: newRole } : user
          )
        );
        toast({
            title: "Role Updated",
            description: `User role has been successfully changed to ${newRole}.`
        })
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">User Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Student ID</CardTitle>
              <CardDescription>Add a new ID and PIN for student registration.</CardDescription>
            </CardHeader>
            <form action={handleCreateStudentId}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input id="studentId" name="studentId" placeholder="e.g., 2024-0007" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pin">PIN</Label>
                  <Input id="pin" name="pin" placeholder="4-digit PIN" required />
                </div>
                 <Button type="submit" className="w-full">Create ID</Button>
              </CardContent>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Manage Student IDs</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>PIN</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingStudentIds ? (
                     Array.from({length: 5}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        </TableRow>
                    ))
                  ) : (
                    studentIds.map(id => (
                      <TableRow key={id.studentId}>
                        <TableCell className="font-mono">{id.studentId}</TableCell>
                        <TableCell className="font-mono">****</TableCell>
                        <TableCell>
                          <Badge variant={id.isRegistered ? "secondary" : "default"}>
                            {id.isRegistered ? "Registered" : "Available"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current Role</TableHead>
                <TableHead className="w-[180px]">Change Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingUsers ? (
                Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-10 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                    </TableRow>
                ))
              ) : (
                users.map(user => (
                    <TableRow key={user.id}>
                    <TableCell>
                        <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={user.avatarUrl} />
                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                        </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                        <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell>
                        <Select
                        value={user.role}
                        onValueChange={(value: Role) => handleRoleChange(user.id, value)}
                        >
                        <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            {allRoles.map(role => (
                            <SelectItem key={role} value={role} className="capitalize">
                                {role}
                            </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
