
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
  // Step 1: Validate Student ID
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [validationError, setValidationError] = useState("");
  const [isValidated, setIsValidated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 2: Register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationError, setRegistrationError] = useState("");
  const { register } = useAuth();

  const handleIdValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationError("");
    const result = await validateStudentId({ studentId, pin });
    if (result.success) {
      setIsValidated(true);
    } else {
      setValidationError(result.message || "Invalid Student ID or PIN.");
    }
    setIsSubmitting(false);
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setRegistrationError("");

    const success = await register(email, name, password, studentId, pin);
    if (!success) {
      setRegistrationError("Registration failed. The email may already be in use or an error occurred.");
    }
    // On success, the register function redirects.
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        {!isValidated ? (
          // Step 1: Validation Form
          <>
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4"><Logo /></div>
              <CardTitle className="text-2xl font-headline">Verify Student ID</CardTitle>
              <CardDescription>Enter your Student ID and PIN to begin registration.</CardDescription>
            </CardHeader>
            <form onSubmit={handleIdValidation}>
              <CardContent className="space-y-4">
                {validationError && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{validationError}</div>}
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input id="studentId" placeholder="e.g., 2024-0001" required value={studentId} onChange={(e) => setStudentId(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pin">PIN</Label>
                  <Input id="pin" type="password" placeholder="Your 4-digit PIN" required value={pin} onChange={(e) => setPin(e.target.value)} />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Verifying..." : "Verify"}
                </Button>
              </CardFooter>
            </form>
          </>
        ) : (
          // Step 2: Registration Form
          <>
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4"><Logo /></div>
              <CardTitle className="text-2xl font-headline">Create your Account</CardTitle>
              <CardDescription>Your ID has been verified. Please complete your registration.</CardDescription>
            </CardHeader>
            <form onSubmit={handleRegistration}>
              <CardContent className="space-y-4">
                {registrationError && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{registrationError}</div>}
                <div className="space-y-2">
                    <Label>Student ID</Label>
                    <Input value={studentId} disabled />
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
                <Button className="w-full" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Registering..." : "Register"}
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
