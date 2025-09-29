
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
import { CheckCircle, Plus, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Post, PostType } from "@/lib/types";

const complianceInitialState = {
  errors: {},
  complianceResult: null,
  message: null,
};

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    return names.length > 1 ? names[0][0] + names[names.length - 1][0] : name.substring(0, 2);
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

export function CreatePostForm({ onNewPost }: { onNewPost: (post: Omit<Post, 'id'|'createdAt'|'authorId'>) => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [content, setContent] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [postType, setPostType] = React.useState<PostType>("announcement");
  const [complianceResult, setComplianceResult] = React.useState(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handlePostSubmit = async (formData: FormData) => {
    const isComplianceCheck = (formData.get('__action_id__') as string)?.includes('checkContentCompliance');
    if (isComplianceCheck) {
      return;
    }

    setIsSubmitting(true);
    const result = await createPostAction(formData);
    
    if (result.success) {
      toast({
          title: "Post Created",
          description: "Your new post has been added to the feed.",
      });
      
      onNewPost({
        title,
        content,
        type: postType
      });

      // Reset form
      if (formRef.current) {
          formRef.current.reset();
      }
      setContent("");
      setTitle("");
      setPostType("announcement");
      setComplianceResult(null);
      setIsOpen(false);
    } else {
       toast({
          title: "Error Creating Post",
          description: result.error || "An unknown error occurred.",
          variant: "destructive"
      });
    }
    setIsSubmitting(false);
  };

  if (!user) return null;

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-full space-y-2"
    >
        <Card className="p-4">
            <div className="flex items-center gap-4">
                <Avatar>
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <CollapsibleTrigger asChild>
                    <div className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between rounded-full bg-muted px-4 py-2 text-muted-foreground hover:bg-secondary/80 transition-colors">
                            <span>What's on your mind?</span>
                            <Plus className="h-5 w-5 text-primary"/>
                        </div>
                    </div>
                </CollapsibleTrigger>
            </div>
        
            <CollapsibleContent>
                <form ref={formRef} action={handlePostSubmit} className="space-y-6 mt-4">
                    <div className="space-y-4">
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
                        <Select name="type" defaultValue={postType} onValueChange={(value) => setPostType(value as PostType)}>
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

                    </div>
                    <CardFooter className="flex justify-end p-0">
                        <Button type="submit" disabled={!title || !content || isSubmitting}>
                            {isSubmitting ? "Publishing..." : "Publish Post"}
                        </Button>
                    </CardFooter>
                </form>
            </CollapsibleContent>
        </Card>
    </Collapsible>
  );
}
