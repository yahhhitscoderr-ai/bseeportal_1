
"use client";

import React from "react";
import { useFormState, useFormStatus } from "react-dom";
import { checkContentCompliance, createPostAction } from "@/app/admin/content/actions";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { useAuth } from "@/lib/auth-context";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Badge } from "../ui/badge";
import { CheckCircle, Info, ThumbsDown, ThumbsUp, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

const complianceInitialState = {
  errors: {},
  complianceResult: null,
  message: null,
};

function ComplianceChecker({ content }: { content: string }) {
  const [state, dispatch] = useFormState(checkContentCompliance, complianceInitialState);
  const { pending } = useFormStatus();

  return (
    <Card className="bg-muted/50">
      <CardHeader>
        <CardTitle className="text-lg">Smart Content Filter</CardTitle>
        <CardDescription>Use generative AI to check if your content complies with campus policies.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={dispatch}>
          <input type="hidden" name="content" value={content} />
          <Button type="submit" disabled={pending || !content}>
            {pending ? "Checking..." : "Check Compliance"}
          </Button>
        </form>

        {state.errors?.content && <p className="text-sm text-destructive mt-2">{state.errors.content}</p>}

        {state.complianceResult && (
          <Alert className="mt-4" variant={state.complianceResult.isCompliant ? "default" : "destructive"}>
            {state.complianceResult.isCompliant ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            <AlertTitle className="flex items-center gap-2">
              {state.complianceResult.isCompliant ? "Content seems compliant" : "Potential Policy Violation"}
            </AlertTitle>
            <AlertDescription>
                {state.complianceResult.reason ? state.complianceResult.reason : "The content appears to align with campus policies."}
            </AlertDescription>
          </Alert>
        )}
         {state.message && !state.complianceResult && <p className="text-sm text-destructive mt-2">{state.message}</p>}
      </CardContent>
    </Card>
  );
}

export function ContentModerationForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [content, setContent] = React.useState("");

  const handlePostSubmit = async (formData: FormData) => {
    await createPostAction(formData);
    toast({
        title: "Post Created",
        description: "Your new post is now live on the news feed.",
    });
    router.push('/dashboard');
  };

  return (
    <form action={handlePostSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create a New Post</CardTitle>
          <CardDescription>Fill out the details below to publish to the news feed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Post Type</Label>
              <Select name="type" defaultValue="announcement">
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">Announcement</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                  <SelectItem value="assignment">Assignment</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" placeholder="e.g., Final Exam Schedule" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              name="content"
              placeholder="Write your main content here..."
              rows={8}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button type="submit">Publish Post</Button>
        </CardFooter>
      </Card>

      {user?.settings.enableAiFilter ? (
        <ComplianceChecker content={content} />
      ) : (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Smart Content Filter Disabled</AlertTitle>
          <AlertDescription>
            To enable AI-powered content checking, please turn it on in the <a href="/settings" className="underline font-semibold">Settings</a> page.
          </AlertDescription>
        </Alert>
      )}
    </form>
  );
}
