"use client"

import { useState, useEffect } from 'react';
import { allRoles, users as initialUsers, studentIds as initialStudentIds } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, StudentId } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { RoleBadge } from '@/components/shared/role-badge';
import { useAuth } from '@/lib/auth-context';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
};

function CreateStudentIdForm({ onStudentIdCreated }: { onStudentIdCreated: (newId: StudentId) => void }) {
  const [studentId, setStudentId] = useState('');
  const [pin, setPin] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !pin) {
      toast({
        title: "Error",
        description: "Student ID and PIN cannot be empty.",
        variant: "destructive"
      });
      return;
    }
    const newId: StudentId = { studentId, pin, isRegistered: false };
    onStudentIdCreated(newId);
    toast({
      title: "Success",
      description: "New Student ID and PIN created."
    });
    setStudentId('');
    setPin('');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Student ID</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <Input 
            placeholder="Student ID" 
            value={studentId} 
            onChange={(e) => setStudentId(e.target.value)} 
          />
          <Input 
            placeholder="PIN" 
            value={pin}
            type="password"
            onChange={(e) => setPin(e.target.value)} 
          />
          <Button type="submit">Create</Button>
        </form>
      </CardContent>
    </Card>
  )
}

interface RegistrationRequest {
    id: number;
    student_id: string;
    name: string;
    email: string;
    status: 'pending' | 'approved' | 'rejected';
}


export default function UserManagementPage() {
  const [users, setUsers] = useState(initialUsers);
  const [studentIds, setStudentIds] = useState(initialStudentIds);
  const [registrationRequests, setRegistrationRequests] = useState<RegistrationRequest[]>([]);
  const { toast } = useToast();
  const { supabase } = useAuth();


  useEffect(() => {
    const fetchRequests = async () => {
        if (!supabase) return;
        const { data, error } = await supabase.from('registration_requests').select('*').eq('status', 'pending');
        if (error) {
            console.error('Error fetching registration requests:', error);
            toast({ title: "Error", description: "Could not fetch registration requests.", variant: "destructive" });
        } else {
            setRegistrationRequests(data || []);
        }
    };
    fetchRequests();
  }, [supabase, toast]);


  const handleRoleChange = (userId: string, newRole: Role) => {
    setUsers(currentUsers =>
      currentUsers.map(user =>
        user.id === userId ? { ...user, role: newRole } : user
      )
    );
    toast({
        title: "Role Updated",
        description: `User role has been successfully changed to ${newRole}.`
    })
  };

  const handleStudentIdCreated = (newId: StudentId) => {
    // In a real app, this would be an API call
    setStudentIds(currentIds => [newId, ...currentIds]);
  }

  const handleRequest = async (request: RegistrationRequest, newStatus: 'approved' | 'rejected') => {
    if (!supabase) return;

    if(newStatus === 'approved') {
        const { data: { user }, error: authError } = await supabase.auth.signUp({
            email: request.email,
            // In a real app, you'd have a secure way to set a password.
            // For this demo, we'll use a default password.
            password: 'password123',
            options: {
              data: {
                full_name: request.name,
              }
            }
        });
        
        if (authError) {
             toast({ title: "Error", description: `Failed to create user: ${authError.message}`, variant: "destructive" });
             return;
        }

    }

    const { error } = await supabase
        .from('registration_requests')
        .update({ status: newStatus })
        .eq('id', request.id);

    if (error) {
        toast({ title: "Error", description: "Failed to update request.", variant: "destructive" });
    } else {
        toast({ title: "Success", description: `Request has been ${newStatus}.` });
        setRegistrationRequests(prev => prev.filter(r => r.id !== request.id));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">User Management</h1>

      <Card>
        <CardHeader>
            <CardTitle>Registration Requests</CardTitle>
        </CardHeader>
        <CardContent>
            {registrationRequests.length > 0 ? (
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Student ID</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {registrationRequests.map(req => (
                            <TableRow key={req.id}>
                                <TableCell>{req.name}</TableCell>
                                <TableCell>{req.email}</TableCell>
                                <TableCell>{req.student_id}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button size="sm" onClick={() => handleRequest(req, 'approved')}>Approve</Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleRequest(req, 'rejected')}>Reject</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ): (
                <p className="text-muted-foreground">No pending registration requests.</p>
            )}
        </CardContent>
      </Card>
      
      <CreateStudentIdForm onStudentIdCreated={handleStudentIdCreated} />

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
              {studentIds.map(id => (
                <TableRow key={id.studentId}>
                  <TableCell className="font-mono">{id.studentId}</TableCell>
                  <TableCell className="font-mono tracking-widest">****</TableCell>
                  <TableCell>
                    <Badge variant={id.isRegistered ? "secondary" : "default"}>
                      {id.isRegistered ? "Registered" : "Available"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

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
              {users.map(user => (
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
