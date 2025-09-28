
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
import { validateStudentId } from "./actions";

export default function RegisterPage() {
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const router = useRouter();


  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // 1. Validate Student ID and PIN first using the server action
    const validationResult = await validateStudentId({ studentId, pin });
    if (!validationResult.success) {
      setError(validationResult.message || "Invalid Student ID or PIN.");
      setIsSubmitting(false);
      return;
    }

    // 2. If validation is successful, proceed with registration
    const registrationSuccess = await register(email, name, password, studentId, pin);
    if (!registrationSuccess) {
      setError("Registration failed. The email may already be in use or an error occurred.");
      setIsSubmitting(false);
    } else {
        // On success, the register function in auth-context handles the redirect.
        // No need to do anything here.
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4"><Logo /></div>
            <CardTitle className="text-2xl font-headline">Create your Account</CardTitle>
            <CardDescription>Enter your details to register.</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegistration}>
            <CardContent className="space-y-4">
            {error && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>}
            
            <div className="space-y-2">
                <Label htmlFor="studentId">Student ID</Label>
                <Input id="studentId" placeholder="e.g., 2024-0001" required value={studentId} onChange={(e) => setStudentId(e.target.value)} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="pin">PIN</Label>
                <Input id="pin" type="password" placeholder="Your 4-digit PIN" required value={pin} onChange={(e) => setPin(e.target.value)} />
            </div>
            
            <hr className="my-4" />

            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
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
            <Button className="w-full" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Registering..." : "Register"}
            </Button>
            </CardFooter>
        </form>

        <div className="p-6 pt-0 text-center">
            <Button variant="link" asChild>
            <Link href="/" className="text-sm text-muted-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Login
            </Link>
            </Button>
        </div>
      </Card>
    </div>
  );
}
