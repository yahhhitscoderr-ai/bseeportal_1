
"use client";

import React, { useActionState } from "react";
import { checkContentCompliance, createPostAction } from "@/app/dashboard/actions";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { CheckCircle, Info, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronsUpDown } from "lucide-react"

const complianceInitialState = {
  errors: {},
  complianceResult: null,
  message: null,
};

function ComplianceChecker({ content, onComplianceCheck }: { content: string, onComplianceCheck: (result: any) => void }) {
  const [state, dispatch] = useActionState(checkContentCompliance, complianceInitialState);
  
  React.useEffect(() => {
    if (state.complianceResult) {
      onComplianceCheck(state.complianceResult);
    }
  }, [state.complianceResult, onComplianceCheck]);

  return (
    <Card className="bg-muted/50 mt-4">
      <CardHeader>
        <CardTitle className="text-base">Smart Content Filter</CardTitle>
        <CardDescription className="text-sm">Use AI to check if your content complies with campus policies before posting.</CardDescription>
      </CardHeader>
      <CardContent>
        {/* The button now uses formAction to trigger the check without a nested form */}
        <Button formAction={dispatch} type="submit" disabled={!content} size="sm">
          Check Compliance
        </Button>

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

export function CreatePostForm() {
  const { toast } = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [content, setContent] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [complianceResult, setComplianceResult] = React.useState(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const handlePostSubmit = async (formData: FormData) => {
    // This is a special check to see if the compliance button was clicked.
    // The `formAction` on the button will cause the form to submit, so we intercept it here.
    // A more robust solution might involve a different state management approach,
    // but this works for this specific nested action case.
    const isComplianceCheck = (formData.get('__action_id__') as string)?.includes('checkContentCompliance');
    if (isComplianceCheck) {
      // The `useActionState` hook for compliance will handle it, so we do nothing here.
      return;
    }

    await createPostAction(formData);
    toast({
        title: "Post Created",
        description: "Your new post has been added to the feed.",
    });
    // Reset form
    if (formRef.current) {
        formRef.current.reset();
    }
    setContent("");
    setTitle("");
    setComplianceResult(null);
    setIsOpen(false);
  };

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full space-y-2"
    >
      <CollapsibleTrigger asChild>
        <div className="flex items-center justify-between space-x-4 px-4">
            <h4 className="text-sm font-semibold">
                {isOpen ? "Creating a new post..." : "What's on your mind?"}
            </h4>
            <Button variant="ghost" size="sm" className="w-9 p-0">
                <ChevronsUpDown className="h-4 w-4" />
                <span className="sr-only">Toggle</span>
            </Button>
        </div>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        {/* The main form now wraps everything, including the compliance checker */}
        <form ref={formRef} action={handlePostSubmit} className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="e.g., Mid-term Exam Schedule" required value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  name="content"
                  placeholder="Share something with the community..."
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                 {/* This hidden input is necessary for the formAction to receive the content */}
                <input type="hidden" name="content" value={content} />
              </div>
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
              
              <ComplianceChecker content={content} onComplianceCheck={setComplianceResult} />

            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" disabled={!title || !content}>Publish Post</Button>
            </CardFooter>
          </Card>
        </form>
      </CollapsibleContent>
    </Collapsible>
  );
}
