
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";
import { MailCheck, MailWarning } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resendVerificationEmail } from "./actions";
import { useToast } from "@/hooks/use-toast";
import { useTransition } from "react";

export default function ConfirmEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleResend = () => {
    if (!email) {
      toast({
        title: "Error",
        description: "No email address found to resend verification.",
        variant: "destructive",
      });
      return;
    }

    startTransition(async () => {
      const result = await resendVerificationEmail(email);
      if (result.success) {
        toast({
          title: "Email Sent",
          description: "A new verification link has been sent to your email address.",
        });
      } else {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent">
            <MailCheck className="h-6 w-6 text-accent-foreground" />
          </div>
          <CardTitle className="mt-4 text-2xl font-headline">Check your inbox</CardTitle>
          <CardDescription>
            We&apos;ve sent a confirmation link to <span className="font-bold">{email || "your email address"}</span>. Please
            click the link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center p-3 rounded-md bg-yellow-50 border border-yellow-200 text-yellow-800">
            <MailWarning className="h-5 w-5 mr-3" />
            <p className="text-sm">
              If you don&apos;t see the email, please check your spam folder.
            </p>
          </div>

          <Button onClick={handleResend} disabled={isPending} className="w-full">
            {isPending ? "Sending..." : "Resend Verification Email"}
          </Button>

          <Button asChild className="w-full" variant="outline">
            <Link href="/">Return to Login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
