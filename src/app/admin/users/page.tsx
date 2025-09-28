
"use client"

import { useState, useEffect } from 'react';
import { allRoles } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { useAuth } from '@/lib/auth-context';
import { Skeleton } from '@/components/ui/skeleton';

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { supabase } = useAuth();

  useEffect(() => {
    async function fetchInitialData() {
        if (!supabase) return;
        setLoading(true);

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

        setLoading(false);
    }

    fetchInitialData();
  }, [supabase, toast]);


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
              {loading ? (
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
