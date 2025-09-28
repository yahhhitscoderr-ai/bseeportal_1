
"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect } from "react"
import { Logo } from "@/components/shared/logo"
import { Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const { user, login, loading, createProfileForExistingUser } = useAuth()
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState("")
  const [showCreateProfile, setShowCreateProfile] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  useEffect(() => {
    if (user) {
      router.push("/dashboard")
    }
  }, [user, router])
  
  const handleCreateProfile = async () => {
    if (!createProfileForExistingUser) return;
    setIsSubmitting(true);
    const result = await createProfileForExistingUser();
    if (result?.error) {
      setError(result.error);
    } else {
       setError("");
       // Re-run login to complete the process
       await handleLogin(new Event('submit') as any);
    }
    setIsSubmitting(false);
  }


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setShowCreateProfile(false)
    setIsSubmitting(true);
    const result = await login(email, password)
    
    if (!result.success) {
       if (result.error === "Invalid login credentials") {
         setError("Invalid email or password. Please try again.")
      } else if (result.error === 'Email not confirmed') {
        setError("Your email is not verified. Please check your inbox for a verification link.");
      } else if (result.error === 'Profile not found') {
        setError("Your account exists but a profile is missing. You can create one now.");
        setShowCreateProfile(true);
      }
      else {
        setError(result.error || 'An unknown error occurred.')
      }
    } else {
      // The redirect to /dashboard will happen in the useEffect
    }
    setIsSubmitting(false);
  }

  if (loading && !isSubmitting) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl font-headline">Welcome to BseePortal</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                {error}
                {error.includes("not verified") && (
                   <Button variant="link" asChild className="p-0 h-auto ml-1">
                      <Link href={`/confirm-email?email=${encodeURIComponent(email)}`}>Resend link?</Link>
                   </Button>
                )}
                 {showCreateProfile && (
                  <Button variant="link" onClick={handleCreateProfile} className="p-0 h-auto ml-1" disabled={isSubmitting}>
                    Click here to create it.
                  </Button>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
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
              {isSubmitting ? "Signing In..." : "Sign In"}
            </Button>
             <Button className="w-full" variant="outline" asChild>
                <Link href="/admin/login">Admin</Link>
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-primary hover:underline">
                Register here
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
