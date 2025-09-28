
"use client"

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { allRoles } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, StudentId, Profile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createStudentIdAction, getStudentIdsAction, getAllUsersAction } from './actions';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

type CombinedUser = StudentId & { profile: Profile | null };

const getInitials = (name: string | undefined | null) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [allUsers, setAllUsers] = useState<CombinedUser[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const fetchInitialData = async () => {
    setLoadingData(true);

    const [studentIdsResult, profilesResult] = await Promise.all([
      getStudentIdsAction(),
      getAllUsersAction(),
    ]);

    if (studentIdsResult.error) {
      toast({ title: "Error fetching student IDs", description: studentIdsResult.error, variant: "destructive" });
    }
    if (profilesResult.error) {
      toast({ title: "Error fetching user profiles", description: profilesResult.error, variant: "destructive" });
    }

    const studentIds = studentIdsResult.studentIds || [];
    const profiles = profilesResult.users || [];
    const profileMap = new Map(profiles.map(p => [p.id, p]));

    const combined = studentIds.map(sid => ({
      ...sid,
      profile: sid.userId ? profileMap.get(sid.userId) || null : null,
    }));
    
    setAllUsers(combined);
    setLoadingData(false);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: Role) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (error) {
      toast({ title: "Error", description: "Failed to update role.", variant: "destructive" });
      console.error(error);
    } else {
      toast({ title: "Role Updated", description: `User role has been changed to ${newRole}.` });
      fetchInitialData(); // Refresh data to show the change
    }
  };

  const handleCreateStudentId = async (formData: FormData) => {
    startTransition(async () => {
      const result = await createStudentIdAction(formData);

      if (result?.error) {
        toast({ title: "Error creating ID", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Student ID Created", description: `ID: ${formData.get('studentId')}` });
        fetchInitialData(); // Refresh the list
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            Create new student IDs and manage roles for all registered users. This table is based on the student ID list.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreateStudentId} className="p-6 border rounded-lg bg-muted/50 mb-6">
            <h3 className="text-lg font-medium mb-2">Create New Student ID</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div className="space-y-1">
                <Label htmlFor="studentId">Student ID</Label>
                <Input id="studentId" name="studentId" placeholder="e.g., 2024-0007" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pin">PIN</Label>
                <Input id="pin" name="pin" placeholder="e.g., 1234" required />
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
                {isPending ? "Creating..." : "Create ID"}
              </Button>
            </div>
          </form>

          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertTitle>How Registration Works</AlertTitle>
            <AlertDescription>
              Users with an 'Available' status have been created by an admin but have not yet registered. To register, a student must go to the <Link href="/register" className="font-semibold underline">Register Page</Link> and sign up using the Student ID and PIN you provided them. Once they do, their status will change to 'Registered'.
            </AlertDescription>
          </Alert>
              
          <Separator className="my-6" />

          <h3 className="text-lg font-medium mb-4">All Users & Student IDs</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>PIN</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="w-[180px]">Change Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingData ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                  </TableRow>
                ))
              ) : allUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No student IDs found. Create one above to get started.
                  </TableCell>
                </TableRow>
              ) : (
                allUsers.map((user) => (
                  <TableRow key={user.studentId}>
                    <TableCell>
                      {user.profile ? (
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={user.profile.avatar_url || undefined} />
                            <AvatarFallback>{getInitials(user.profile.name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.profile.name}</p>
                            <p className="text-xs text-muted-foreground">{user.profile.email}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-muted-foreground">Not Registered</div>
                      )}
                    </TableCell>
                    <TableCell className="font-mono">{user.studentId}</TableCell>
                    <TableCell className="font-mono">{user.pin}</TableCell>
                    <TableCell>
                      <Badge variant={user.isRegistered ? "secondary" : "outline"}>
                        {user.isRegistered ? 'Registered' : 'Available'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.profile?.role && <RoleBadge role={user.profile.role} />}
                    </TableCell>
                    <TableCell>
                      {user.profile ? (
                        <Select
                          value={user.profile.role}
                          onValueChange={(value: Role) => handleRoleChange(user.profile!.id, value)}
                          disabled={user.profile.role === 'admin'}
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
                      ) : (
                         <Select disabled>
                            <SelectTrigger>
                                <SelectValue placeholder="N/A" />
                            </SelectTrigger>
                        </Select>
                      )}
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
