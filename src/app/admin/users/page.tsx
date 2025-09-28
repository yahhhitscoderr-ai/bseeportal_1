
"use client"

import { useEffect, useState, useTransition } from 'react';
import { allRoles } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, User, StudentId, Profile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createStudentIdAction, getStudentIdsAction, getAllUsersAction } from './actions';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [studentIds, setStudentIds] = useState<StudentId[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingStudentIds, setLoadingStudentIds] = useState(true);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const fetchInitialData = async () => {
        setLoadingStudentIds(true);
        setLoadingUsers(true);
        
        const [studentIdsResult, usersResult] = await Promise.all([
            getStudentIdsAction(),
            getAllUsersAction()
        ]);

        if(studentIdsResult.error) {
            console.error('Error fetching student IDs:', studentIdsResult.error);
            toast({ title: "Error", description: studentIdsResult.error, variant: "destructive" });
        } else {
            setStudentIds(studentIdsResult.studentIds || []);
        }

        if (usersResult.error) {
            console.error('Error fetching users:', usersResult.error);
            toast({ title: "Error", description: usersResult.error, variant: "destructive" });
        } else {
            setUsers(usersResult.users || []);
        }
        
        setLoadingStudentIds(false);
        setLoadingUsers(false);
  }

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: Role) => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)
        .select();

      if (error) {
          toast({ title: "Error", description: "Failed to update role.", variant: "destructive" });
          console.error(error);
      } else {
          toast({
              title: "Role Updated",
              description: `User role has been successfully changed to ${newRole}.`
          });
          setUsers(currentUsers =>
            currentUsers.map(user =>
              user.id === userId ? { ...user, role: newRole } : user
            )
          );
      }
  };

  const handleCreateStudentId = async (formData: FormData) => {
      startTransition(async () => {
        const result = await createStudentIdAction(formData);
        
        if (result?.error) {
            toast({ title: "Error creating ID", description: result.error, variant: "destructive" });
        } else {
            toast({
                title: "Student ID Created",
                description: `ID: ${formData.get('studentId')}`
            });
            // Refresh the list
            fetchInitialData();
        }
      });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">User Management</h1>
        <p className="text-muted-foreground">Manage user roles and pre-registered student IDs.</p>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="student-ids">Student IDs</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
            <Card>
                <CardHeader>
                <CardTitle>All Registered Users</CardTitle>
                <CardDescription>View and manage roles for all registered users in the system.</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Student ID</TableHead>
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
                                <TableCell><Skeleton className="h-10 w-24" /></TableCell>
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
                                    <AvatarImage src={user.avatar_url || undefined} />
                                    <AvatarFallback>{getInitials(user.name || '')}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{user.name}</span>
                                </div>
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.student_id || 'N/A'}</TableCell>
                            <TableCell>
                                {user.role && <RoleBadge role={user.role} />}
                            </TableCell>
                            <TableCell>
                                <Select
                                value={user.role}
                                onValueChange={(value: Role) => handleRoleChange(user.id, value)}
                                disabled={user.role === 'admin'}
                                >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {allRoles.map(role => (
                                    <SelectItem key={role} value={role} className="capitalize" disabled={role === 'admin'}>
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
        </TabsContent>
        
        <TabsContent value="student-ids">
          <Card>
            <CardHeader>
              <CardTitle>Manage Student IDs</CardTitle>
              <CardDescription>
                Add new student IDs for pre-registration and view the status of existing ones.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleCreateStudentId} className="p-6 border rounded-lg bg-muted/50 mb-6">
                  <h3 className="text-lg font-medium mb-2">Create New Student ID</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                      <div className="space-y-1">
                          <Label htmlFor="studentId">Student ID</Label>
                          <Input id="studentId" name="studentId" placeholder="e.g., 2024-0007" required />
                      </div>
                       <div className="space-y-1">
                          <Label htmlFor="pin">PIN</Label>
                          <Input id="pin" name="pin" placeholder="e.g., 1234" required />
                      </div>
                      <div className="space-y-1">
                          <Label htmlFor="role">Role</Label>
                          <Select name="role" defaultValue="student" required>
                              <SelectTrigger>
                                  <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent>
                                  {allRoles.map(role => (
                                  <SelectItem key={role} value={role} className="capitalize" disabled={role === 'admin'}>
                                      {role}
                                  </SelectItem>
                                  ))}
                              </SelectContent>
                          </Select>
                      </div>
                      <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
                          {isPending ? "Creating..." : "Create ID"}
                      </Button>
                  </div>
              </form>
              
              <Separator className="my-6" />

              <h3 className="text-lg font-medium mb-4">Available & Registered IDs</h3>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Student ID</TableHead>
                          <TableHead>PIN</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {loadingStudentIds ? (
                          Array.from({ length: 3 }).map((_, i) => (
                          <TableRow key={i}>
                              <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                              <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                              <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                          </TableRow>
                          ))
                      ) : (
                          studentIds.map((id) => (
                              <TableRow key={id.studentId}>
                                  <TableCell className="font-mono">{id.studentId}</TableCell>
                                  <TableCell className="font-mono">{id.pin}</TableCell>
                                  <TableCell className="capitalize">{id.role || 'N/A'}</TableCell>
                                  <TableCell>
                                      <Badge variant={id.isRegistered ? "secondary" : "default"}>
                                          {id.isRegistered ? 'Registered' : 'Available'}
                                      </Badge>
                                  </TableCell>
                              </TableRow>
                          ))
                      )}
                  </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
