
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
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClientComponentClient();

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Step 1: Check if the hardcoded bootstrap credentials are used.
    if (adminId === ADMIN_ID && pin === ADMIN_PIN) {
        // Step 2: Check if any admin user already exists in the database.
        const { data: adminUsers, error: queryError } = await supabase
            .from('profiles')
            .select('id')
            .eq('role', 'admin');

        if (queryError) {
            setError("Database error. Could not verify admin status.");
            setLoading(false);
            return;
        }

        // If no admin exists, redirect to the special admin registration page.
        if (adminUsers.length === 0) {
            toast({
                title: "First-time Admin Setup",
                description: "No admin account found. Redirecting to admin registration."
            });
            // Use a simple token for one-time verification
            const verificationToken = btoa(`${ADMIN_ID}:${ADMIN_PIN}`);
            router.push(`/admin/register?verification=${verificationToken}`);
            return;
        }

        // If admins exist, proceed to the normal login flow.
        // Find the first admin's email to pre-fill the main login form.
        const { data: adminProfile } = await supabase
            .from('profiles')
            .select('email')
            .eq('role', 'admin')
            .limit(1)
            .single();

        if (adminProfile) {
            toast({
                title: "Admin Verification Successful",
                description: "Please log in with your registered admin credentials to continue."
            });
            router.push(`/?email=${encodeURIComponent(adminProfile.email)}`);
        } else {
             setError("Could not find a registered admin's email.");
        }
        
    } else {
      setError("Invalid Admin ID or PIN.");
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
