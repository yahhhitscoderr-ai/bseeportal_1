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
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [studentId, setStudentId] = useState("");
  const [pin, setPin] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { validateStudentId, register } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleIdValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const isValid = await validateStudentId(studentId, pin);
    if (isValid) {
      setStep(2);
    } else {
      setError("Invalid Student ID or PIN, or ID is already registered.");
    }
    setLoading(false);
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const success = await register(studentId, email, name);
    if (success) {
      toast({
        title: "Request Submitted",
        description: "Your account registration request has been submitted for admin approval.",
      });
      router.push("/");
    } else {
      setError("Registration failed. Please try again.");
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
          <CardTitle className="text-2xl font-headline">Create your Account</CardTitle>
          <CardDescription>
            {step === 1
              ? "First, validate your student credentials."
              : "Now, set up your account details."}
          </CardDescription>
        </CardHeader>

        {step === 1 && (
          <form onSubmit={handleIdValidation}>
            <CardContent className="space-y-4">
              {error && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>}
              <div className="space-y-2">
                <Label htmlFor="studentId">Student ID</Label>
                <Input
                  id="studentId"
                  placeholder="2024-0000"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pin">PIN</Label>
                <Input
                  id="pin"
                  type="password"
                  placeholder="Provided by admin"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={loading}>
                {loading ? "Validating..." : "Validate ID"}
              </Button>
            </CardFooter>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleRegistration}>
            <CardContent className="space-y-4">
              {error && <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>}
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
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <p className="text-xs text-muted-foreground">You will use this to log in.</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
               <Button className="w-full" type="submit" disabled={loading}>
                {loading ? "Registering..." : "Submit for Approval"}
              </Button>
            </CardFooter>
          </form>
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
