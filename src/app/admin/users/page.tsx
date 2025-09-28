"use client"

import { useState } from 'react';
import { allRoles, users as initialUsers, studentIds as initialStudentIds } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, User, StudentId } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createStudentIdAction } from './actions';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [studentIds, setStudentIds] = useState<StudentId[]>(initialStudentIds);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const { toast } = useToast();

  const handleRoleChange = async (userId: string, newRole: Role) => {
      // This is a mock implementation. In a real app, you'd update this in your database.
      setUsers(currentUsers =>
        currentUsers.map(user =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );
      toast({
          title: "Role Updated (Mock)",
          description: `User role has been successfully changed to ${newRole}.`
      })
  };

  const handleCreateStudentId = async (formData: FormData) => {
      const studentId = formData.get('studentId') as string;
      const pin = formData.get('pin') as string;

      if (!studentId || !pin) {
          toast({ title: "Error", description: "Student ID and PIN cannot be empty.", variant: "destructive" });
          return;
      }
      
      const newId: StudentId = { studentId, pin, isRegistered: false };
      
      setStudentIds(currentIds => [...currentIds, newId]);
      
      toast({
          title: "Student ID Created (Mock)",
          description: `ID: ${studentId}`
      });

      // Here you would typically revalidate the path or fetch new data
      // For now, we are just updating local state.
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">User Management</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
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

        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Create New Student ID</CardTitle>
                    <CardDescription>Add a new student ID and PIN for pre-registration.</CardDescription>
                </CardHeader>
                <form action={handleCreateStudentId}>
                    <CardContent className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="studentId">Student ID</Label>
                            <Input id="studentId" name="studentId" placeholder="e.g., 2024-0007" required />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="pin">PIN</Label>
                            <Input id="pin" name="pin" placeholder="e.g., 1234" required />
                        </div>
                        <Button type="submit" className="w-full">Create ID</Button>
                    </CardContent>
                </form>
            </Card>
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
                            {studentIds.map((id) => (
                                <TableRow key={id.studentId}>
                                    <TableCell>{id.studentId}</TableCell>
                                    <TableCell className="font-mono">{id.pin}</TableCell>
                                    <TableCell>
                                        <Badge variant={id.isRegistered ? "secondary" : "default"}>
                                            {id.isRegistered ? 'Registered' : 'Available'}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
