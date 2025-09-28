
"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { ArrowLeft, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createStudentIdAction } from "../users/actions";

const ADMIN_ID = "ADMIN-001";
const ADMIN_PIN = "001-ABC";

function AdminRegisterPageContents() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [isVerified, setIsVerified] = useState(false);
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const { register } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const verificationToken = searchParams.get('verification');
    if (verificationToken) {
      try {
        const decoded = atob(verificationToken);
        const [id, pin] = decoded.split(':');
        if (id === ADMIN_ID && pin === ADMIN_PIN) {
          setIsVerified(true);
        } else {
          router.push('/admin/login');
        }
      } catch (e) {
        router.push('/admin/login');
      }
    } else {
      router.push('/admin/login');
    }
  }, [searchParams, router]);

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    setRegistrationError("");

    // Step 1: Create the Student ID entry for the admin
    const formData = new FormData();
    formData.append('studentId', ADMIN_ID);
    formData.append('pin', ADMIN_PIN);
    formData.append('role', 'admin');

    const createIdResult = await createStudentIdAction(formData);
    // We can ignore 'already exists' error, as we might be re-running this.
    if (createIdResult?.error && !createIdResult.error.includes('already exists')) {
        setRegistrationError(`Failed to create admin ID entry: ${createIdResult.error}`);
        setIsRegistering(false);
        return;
    }

    // Step 2: Register the user with Supabase
    const result = await register(email, password, { name, studentId: ADMIN_ID, role: 'admin' });

    if (result.error) {
        setRegistrationError(result.error);
        setIsRegistering(false);
    } else {
        toast({
            title: "Admin Account Created",
            description: "Please check your email to confirm your account, then log in.",
        });
        router.push(`/confirm-email?email=${encodeURIComponent(email)}`);
    }
  };

  if (!isVerified) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                        <ShieldAlert className="h-6 w-6 text-destructive" />
                    </div>
                    <CardTitle>Access Denied</CardTitle>
                    <CardDescription>Invalid verification token. You are being redirected.</CardDescription>
                </CardHeader>
            </Card>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4"><Logo /></div>
            <CardTitle className="text-2xl font-headline">Create First Admin Account</CardTitle>
            <CardDescription>Enter your details to set up the primary administrator account.</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegistration}>
            <CardContent className="space-y-4">
            {registrationError && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{registrationError}</div>}
            
            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="admin@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                >
                    {showPassword ? <EyeOff /> : <Eye />}
                </Button>
                </div>
            </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit" disabled={isRegistering}>
                    {isRegistering ? "Creating Account..." : "Create Admin Account"}
                </Button>
            </CardFooter>
        </form>

        <div className="p-6 pt-0 text-center">
            <Button variant="link" asChild>
            <Link href="/admin/login" className="text-sm text-muted-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Admin Login
            </Link>
            </Button>
        </div>
      </Card>
    </div>
  );
}

export default function AdminRegisterPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AdminRegisterPageContents />
        </Suspense>
    )
}
