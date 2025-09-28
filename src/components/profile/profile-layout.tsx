
'use client';
import React, { useState, useRef, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { attendanceRecords, fundRecords, activityRecords } from "@/lib/data"
import { User, Attendance, Fund, Activity } from "@/lib/types"
import { RoleBadge } from "../shared/role-badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";
import { Button } from '../ui/button';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth-context';
import { updateAvatarAction } from '@/app/profile/actions';

function AboutTab({ user }: { user: User }) {
    return (
        <Card>
            <CardHeader><CardTitle>About</CardTitle></CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">{user.bio || "This user has not written a bio yet."}</p>
            </CardContent>
        </Card>
    );
}

function AttendanceTab({ records }: { records: Attendance[] }) {
    return (
        <Card>
            <CardHeader><CardTitle>Attendance</CardTitle></CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {records.map((record) => (
                            <TableRow key={record.date}>
                                <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant={record.status === 'present' ? 'default' : record.status === 'absent' ? 'destructive' : 'secondary'} className={cn(record.status === 'present' && 'bg-green-500')}>
                                        {record.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function FundsTab({ records }: { fundRecords: Fund[] }) {
    const total = fundRecords.reduce((acc, fund) => acc + fund.amount, 0);
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Funds</CardTitle>
                    <div className="text-lg font-bold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)}</div>
                </div>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fundRecords.map((fund) => (
                            <TableRow key={fund.id}>
                                <TableCell>{new Date(fund.date).toLocaleDateString()}</TableCell>
                                <TableCell>{fund.description}</TableCell>
                                <TableCell className={cn("text-right font-mono", fund.type === 'income' ? 'text-green-600' : 'text-red-600')}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(fund.amount)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function ActivitiesTab({ records }: { records: Activity[] }) {
    return (
        <Card>
            <CardHeader><CardTitle>Activities</CardTitle></CardHeader>
            <CardContent>
                <div className="space-y-4">
                {records.map(activity => (
                    <div key={activity.id} className="p-4 border rounded-lg">
                        <p className="font-semibold">{activity.name}</p>
                        <p className="text-sm text-muted-foreground">{new Date(activity.date).toLocaleDateString()}</p>
                        <p className="text-sm mt-2">{activity.description}</p>
                    </div>
                ))}
                </div>
            </CardContent>
        </Card>
    );
}


export function ProfileLayout({ user }: { user: User }) {
    const { toast } = useToast();
    const { updateUser } = useAuth();
    const [isUploading, startUploadTransition] = useTransition();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getInitials = (name: string) => {
        if (!name) return 'U';
        const names = name.split(' ');
        return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
    };
    
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !user) return;

        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        if (!cloudName || !uploadPreset) {
            toast({
                title: "Upload Error",
                description: "Cloudinary environment variables are not configured.",
                variant: "destructive",
            });
            return;
        }

        startUploadTransition(async () => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', uploadPreset);
            formData.append('public_id', `avatars/${user.id}`);

            try {
                const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error.message || 'Failed to upload to Cloudinary');
                }

                const data = await response.json();
                const avatarUrl = data.secure_url;

                const result = await updateAvatarAction({ userId: user.id, avatarUrl });

                if (result.success) {
                    updateUser({ ...user, avatarUrl });
                    toast({
                        title: "Avatar Uploaded",
                        description: "Your new profile picture has been saved.",
                    });
                } else {
                    toast({
                        title: "Update Failed",
                        description: result.error || "Could not save the new avatar to your profile.",
                        variant: "destructive",
                    });
                }
            } catch (error: any) {
                 toast({
                    title: "Upload Failed",
                    description: error.message || "An unknown error occurred during upload.",
                    variant: "destructive",
                });
            }
        });
    }

    const userAttendance = attendanceRecords[user.id] || [];
    const userFunds = fundRecords[user.id] || [];
    const userActivities = activityRecords[user.id] || [];

    return (
        <>
        <div className="space-y-6">
            <Card>
                <CardHeader className="p-0">
                    <div className="h-20 bg-gradient-to-r from-primary to-accent" />
                </CardHeader>
                <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                         <div className="relative -mt-16">
                            <div className="group relative">
                                <Avatar className="h-24 w-24 border-4 border-card">
                                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                </Avatar>
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-16 w-16 rounded-full hover:bg-black/50"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        title="Upload new photo"
                                    >
                                        {isUploading ? <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div> : <Upload className="h-8 w-8 text-white" />}
                                    </Button>
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                onChange={handleFileChange}
                                accept="image/png, image/jpeg, image/gif"
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
                            <div className="flex items-center gap-2 mt-1">
                                <RoleBadge role={user.role} />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="about" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="about">About</TabsTrigger>
                    <TabsTrigger value="attendance">Attendance</TabsTrigger>
                    <TabsTrigger value="funds">Funds</TabsTrigger>
                    <TabsTrigger value="activities">Activities</TabsTrigger>
                </TabsList>
                <TabsContent value="about" className="mt-6"><AboutTab user={user} /></TabsContent>
                <TabsContent value="attendance" className="mt-6"><AttendanceTab records={userAttendance} /></TabsContent>
                <TabsContent value="funds" className="mt-6"><FundsTab fundRecords={userFunds} /></TabsContent>
                <TabsContent value="activities" className="mt-6"><ActivitiesTab records={userActivities} /></TabsContent>
            </Tabs>
        </div>
        </>
    );
}
