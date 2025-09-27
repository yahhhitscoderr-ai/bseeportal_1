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
import { studentIds, users } from "@/lib/data";

export default function AdminLoginPage() {
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const adminIdRecord = studentIds.find(
      (id) => id.studentId === studentId && id.studentId === "ADMIN-001"
    );

    if (!adminIdRecord || adminIdRecord.pin !== pin) {
      setError("Invalid Admin ID or PIN.");
      setLoading(false);
      return;
    }
    
    const adminUser = users.find(u => u.role === 'admin');

    if (!adminUser) {
        setError("Admin user not found in the system.");
        setLoading(false);
        return;
    }

    // In a real app, you would have a more secure way to handle admin login.
    // For this demo, we assume the admin user has a known password set in Supabase.
    // We are logging the user in with their email and a password they would have set.
    // The previous implementation had 'password123' hardcoded, which was likely the issue.
    // We will use the same hardcoded password for now as we don't have a password field here.
    // Ensure the admin user in your Supabase Auth has this password.
    const success = await login(adminUser.email, 'password123');

    if (success) {
      toast({
        title: "Admin Login Successful",
        description: "Redirecting to the admin portal...",
      });
      router.push("/admin");
    } else {
      setError("Admin login failed. Please ensure the admin user exists in Supabase with the correct password.");
    }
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
                placeholder=""
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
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
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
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
