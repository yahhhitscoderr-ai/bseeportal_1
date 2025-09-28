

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
import { users } from "@/lib/data";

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

    // This is a mock admin login. In a real app, you would have a proper way
    // to identify and log in admins.
    if (studentId !== 'ADMIN-001' || pin !== '001-ABC') {
      setError("Invalid Admin ID or PIN.");
      setLoading(false);
      return;
    }
    
    const adminUser = users.find(u => u.role === 'admin');

    if (!adminUser) {
        setError("Admin user not found in the mock data.");
        setLoading(false);
        return;
    }

    // Since we are using a shared login function, we'll log in the admin
    // using their email and a placeholder password.
    // In a real app, admin login might be a separate flow.
    const result = await login(adminUser.email, "password"); // Assuming a dummy password for mock login

    if (result.success) {
      toast({
        title: "Admin Login Successful",
        description: "Redirecting to the admin portal...",
      });
      router.push("/admin");
    } else {
      // This path is tricky in a mock setup. We'll show a generic error.
      setError(result.error || "Admin login failed. SuperTokens might be misconfigured or the mock user is incorrect.");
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
                placeholder="ADMIN-001"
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
                    placeholder="001-ABC"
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
