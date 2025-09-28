
"use client"

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { allRoles } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createStudentIdAction, getCombinedUserAndStudentIdData, updateUserRoleAction } from './actions';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

type CombinedData = { 
  studentId: string;
  pin: string;
  isRegistered: boolean;
  role: Role;
  user?: Partial<User> 
};

const getInitials = (name: string | undefined | null) => {
    if (!name) return 'N/A';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [combinedData, setCombinedData] = useState<CombinedData[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const fetchInitialData = async () => {
    setLoadingData(true);
    const result = await getCombinedUserAndStudentIdData();
    if (result.error) {
      toast({ title: "Error fetching user data", description: result.error, variant: "destructive" });
    } else {
        setCombinedData(result.data as CombinedData[] || []);
    }
    setLoadingData(false);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: Role) => {
      startTransition(async () => {
        const result = await updateUserRoleAction(userId, newRole);
        if (result.success) {
            toast({ title: "Role Updated", description: `User role has been changed to ${newRole}.` });
            fetchInitialData(); // Refetch data to show the change
        } else {
            toast({ title: "Error", description: result.error, variant: "destructive" });
        }
    });
  };

  const handleCreateStudentId = async (formData: FormData) => {
    startTransition(async () => {
      const result = await createStudentIdAction(formData);

      if (result?.error) {
        toast({ title: "Error creating ID", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Student ID Created", description: `ID: ${formData.get('studentId')} has been added.` });
        fetchInitialData(); // Refetch to show the new ID
      }
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            Create new student IDs and manage roles for all registered users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreateStudentId} className="p-6 border rounded-lg bg-muted/50 mb-6">
            <h3 className="text-lg font-medium mb-4">Create New Student ID</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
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
                <Select name="role" required>
                    <SelectTrigger id="role">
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
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Creating..." : "Create ID"}
              </Button>
            </div>
          </form>

          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertTitle>How Registration Works</AlertTitle>
            <AlertDescription>
              First, create an available Student ID, PIN and Role. Then, a student must go to the <Link href="/register" className="font-semibold underline">Register Page</Link> and sign up using the ID/PIN you provided. Once they register, they will appear as 'Registered' in the table below with their details.
            </AlertDescription>
          </Alert>
              
          <Separator className="my-6" />

          <h3 className="text-lg font-medium mb-4">All Student IDs</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student ID</TableHead>
                <TableHead>PIN</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Role</TableHead>
                <TableHead>Registered User</TableHead>
                <TableHead>Change Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingData ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-40" /></TableCell>
                  </TableRow>
                ))
              ) : combinedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No Student IDs found. Create one above to get started.
                  </TableCell>
                </TableRow>
              ) : (
                combinedData.map((item) => (
                  <TableRow key={item.studentId}>
                     <TableCell className="font-mono">{item.studentId}</TableCell>
                     <TableCell className="font-mono">{item.pin}</TableCell>
                     <TableCell>
                        {item.isRegistered ? (
                             <Badge variant="default" className="bg-green-500">Registered</Badge>
                        ) : (
                            <Badge variant="secondary">Available</Badge>
                        )}
                     </TableCell>
                     <TableCell>
                        <RoleBadge role={item.role} />
                     </TableCell>
                    <TableCell>
                      {item.user ? (
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={item.user.avatarUrl || undefined} />
                            <AvatarFallback>{getInitials(item.user.name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{item.user.name}</p>
                            <p className="text-xs text-muted-foreground">{item.user.email}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground">Not Registered</div>
                      )}
                    </TableCell>
                    <TableCell>
                       {item.user && item.isRegistered && item.role !== 'admin' ? (
                          <Select
                            value={item.user.role}
                            onValueChange={(value: Role) => handleRoleChange(item.user!.id!, value)}
                            disabled={isPending}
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
                       ) : null}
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
