

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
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
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function AdminLoginPage() {
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClientComponentClient();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Step 1: Validate Admin ID and PIN in the student_ids table
    const { data: studentIdRecord, error: studentIdError } = await supabase
        .from('student_ids')
        .select('*')
        .eq('student_id', studentId)
        .eq('pin', pin)
        .eq('role', 'admin')
        .single();
    
    if (studentIdError || !studentIdRecord) {
        setError("Invalid Admin ID or PIN.");
        setLoading(false);
        return;
    }

    if (!studentIdRecord.is_registered || !studentIdRecord.user_id) {
        setError("This Admin ID is not fully registered with a user account.");
        setLoading(false);
        return;
    }

    // Step 2: Get the admin's email from the profiles table
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', studentIdRecord.user_id)
        .single();

    if (profileError || !profile) {
        setError("Could not find the admin user profile associated with this ID.");
        setLoading(false);
        return;
    }
    
    // Step 3: Log in using the fetched email. The user must provide their actual password.
    // We can't use a hardcoded password anymore. We'll ask the user for their email/password.
    // For simplicity here, we assume the admin is already logged in or uses a dedicated login form.
    // Let's adjust the form to ask for the password of the admin's account.

    // The original logic was flawed because it assumed a mock user and password.
    // A real admin would have a registered email and password.
    // The credentials "ADMIN-001" and "001-ABC" are for identifying the admin, not for logging in.
    // The admin should use their real email and password.
    // Let's modify the form to be a standard email/password login for simplicity,
    // but check if the user is an admin after login.
    
    // Re-simplifying the login for the purpose of this interaction.
    // We will find the admin email and log in with a fixed password for now as per the original structure,
    // but this is not secure for production.
    
    // The user associated with the admin student ID is required to log in.
    // We need their email to do so. The password must be known by the user.
    // The simplest flow is to just use the standard login page and protect the /admin route.

    // Let's stick to the prompt's implied flow: ID/PIN -> Login
    // The UI doesn't ask for a password, so we cannot proceed with a real `login` call.
    // We will simulate the login by finding the user and then calling login.
    // This implies the admin user has a known password.
    
    const { data: { user } } = await supabase.auth.getUser();

    // If a user is already logged in, check if they are the correct admin
    if (user) {
        if (user.id === studentIdRecord.user_id) {
            toast({ title: "Admin Access Granted" });
            router.push("/admin");
            return;
        } else {
            setError("Another user is logged in. Please log out first.");
            setLoading(false);
            return;
        }
    }

    // If no user is logged in, we cannot proceed as we don't have the password.
    // The form needs a password field.
    setError("Admin login requires email and password. Please use the main login page and ensure you are registered as an admin.");
    setLoading(false);

  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
                <Logo />
            </div>
          <CardTitle className="text-2xl font-headline">Admin Portal Access</CardTitle>
          <CardDescription>
            Enter your administrator credentials to continue.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleAdminLogin}>
          <CardContent className="space-y-4">
            {error && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="studentId">Admin ID</Label>
              <Input
                id="studentId"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="ADMIN-001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pin">PIN</Label>
               <div className="relative">
                <Input
                    id="pin"
                    type={showPin ? "text" : "password"}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="001-ABC"
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPin(!showPin)}
                >
                    {showPin ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
              Note: You must be separately logged into your registered admin account via the main login page to access the portal. This form is for verification only.
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Enter"}
            </Button>
          </CardFooter>
        </form>

        <div className="p-6 pt-0 text-center">
             <Button variant="link" asChild>
                <Link href="/" className="text-sm text-muted-foreground">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Main Login
                </Link>
            </Button>
        </div>
      </Card>
    </div>
  );
}
