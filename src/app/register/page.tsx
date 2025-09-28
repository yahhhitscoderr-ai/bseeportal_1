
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
import { validateStudentId } from "./actions";
import { markStudentIdAsRegistered } from "./actions";

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1 for validation, 2 for registration

  // Step 1: Validation
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [isVaidating, setIsValidating] = useState(false);

  // Step 2: Registration
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const { register } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsValidating(true);
    setValidationError("");

    const result = await validateStudentId({ studentId, pin });
    if (result.success) {
      setStep(2);
    } else {
      setValidationError(result.message || "An unknown error occurred.");
    }
    setIsValidating(false);
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    setRegistrationError("");

    const result = await register(email, password, { name });

    if (result.error) {
        if (result.error.includes('already exists')) {
            setRegistrationError("This email address is already registered. Please try logging in instead.");
        } else {
            setRegistrationError(result.error || "Registration failed. An unexpected error occurred.");
        }
      setIsRegistering(false);
    } else if (result.user) {
        // Explicitly create the profile and mark the student ID as registered.
        await markStudentIdAsRegistered(studentId, result.user.id, name, result.user.email!);
        router.push(`/confirm-email?email=${encodeURIComponent(email)}`);
    } else {
        // This case handles when signup is successful but user object is null
        // which means email confirmation is required.
        router.push(`/confirm-email?email=${encodeURIComponent(email)}`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        {step === 1 ? (
          <>
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4"><Logo /></div>
              <CardTitle className="text-2xl font-headline">Verify Student ID</CardTitle>
              <CardDescription>Enter your Student ID and PIN to begin registration.</CardDescription>
            </CardHeader>
            <form onSubmit={handleValidation}>
              <CardContent className="space-y-4">
                {validationError && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{validationError}</div>}
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input id="studentId" placeholder="e.g., 2024-0001" required value={studentId} onChange={(e) => setStudentId(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pin">PIN</Label>
                  <div className="relative">
                    <Input id="pin" type={showPin ? "text" : "password"} required value={pin} onChange={(e) => setPin(e.target.value)} />
                    <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground" onClick={() => setShowPin(!showPin)}>
                      {showPin ? <EyeOff /> : <Eye />}
                    </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit" disabled={isVaidating}>
                  {isVaidating ? "Verifying..." : "Verify & Proceed"}
                </Button>
              </CardFooter>
            </form>
          </>
        ) : (
          <>
            <CardHeader className="space-y-1 text-center">
                <div className="flex justify-center mb-4"><Logo /></div>
                <CardTitle className="text-2xl font-headline">Create your Account</CardTitle>
                <CardDescription>Your ID has been verified. Now, enter your details to register.</CardDescription>
            </CardHeader>
            <form onSubmit={handleRegistration}>
                <CardContent className="space-y-4">
                {registrationError && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{registrationError}</div>}
                
                <div className="p-3 rounded-md bg-accent/50 border border-accent">
                    <p className="text-sm font-medium text-accent-foreground">Student ID: <span className="font-mono">{studentId}</span></p>
                </div>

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
                    <Button className="w-full" type="submit" disabled={isRegistering}>
                        {isRegistering ? "Registering..." : "Complete Registration"}
                    </Button>
                </CardFooter>
            </form>
          </>
        )}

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
