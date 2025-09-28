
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

const ADMIN_ID = "ADMIN-001";
const ADMIN_PIN = "001-ABC";

export default function AdminLoginPage() {
  const [adminId, setAdminId] = useState("");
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

    if (adminId !== ADMIN_ID || pin !== ADMIN_PIN) {
        setError("Invalid Admin ID or PIN.");
        setLoading(false);
        return;
    }

    // Since we know the ID/PIN is correct, we now need to log in the actual admin user.
    // This requires a pre-existing admin user in Supabase.
    // We'll fetch the admin's email from the profiles table.
    try {
        const { data: adminProfile, error: profileError } = await supabase
            .from('profiles')
            .select('email')
            .eq('role', 'admin')
            .limit(1)
            .single();
        
        if (profileError || !adminProfile) {
            setError("Admin user not found in the database. Please ensure an admin account is registered.");
            setLoading(false);
            return;
        }

        // NOTE: This flow assumes you know the admin's password or are using a different
        // login method in a real-world scenario. For this implementation, we'll
        // redirect to the main login, assuming the user will log in as admin there.
        // A more robust solution might involve a dedicated admin password.

        // For simplicity, we are redirecting to the main page to login.
        // The admin layout will then protect the /admin route.
        toast({
            title: "Admin Verification Successful",
            description: "Please log in with your admin account credentials to continue."
        });
        router.push(`/?email=${encodeURIComponent(adminProfile.email)}`);

    } catch (err) {
        setError("An unexpected error occurred while trying to verify the admin.");
        setLoading(false);
    }
  };

  const handleDirectLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // A simplified direct login for demonstration if the above flow is too complex
    // This requires an admin email and password to be entered.
    // This function is not used in the form onSubmit to match the requested flow.
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
                <Logo />
            </div>
          <CardTitle className="text-2xl font-headline">Admin Portal Login</CardTitle>
          <CardDescription>
            Enter your administrator credentials to continue.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleAdminLogin}>
          <CardContent className="space-y-4">
            {error && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="adminId">Admin ID</Label>
              <Input
                id="adminId"
                type="text"
                required
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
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
                    placeholder="••••••••"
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
