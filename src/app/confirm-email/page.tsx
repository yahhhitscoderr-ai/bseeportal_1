
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";
import { MailCheck, MailWarning } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useTransition } from "react";
import { ThirdPartyEmailPasswordAuth } from "supertokens-auth-react/recipe/thirdpartyemailpassword";


export default function ConfirmEmailPage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  // With SuperTokens, email verification is typically handled via a link sent to the user.
  // The user clicks the link which contains a token. SuperTokens verifies this on the backend.
  // A custom UI for resending is possible but requires a backend API call.

  const handleResend = () => {
    toast({
      title: "Feature not implemented",
      description: "Resending verification emails requires a custom backend implementation with SuperTokens.",
      variant: "destructive",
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
            If you signed up with an email and password, we&apos;ve sent a confirmation link to your email address. Please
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
