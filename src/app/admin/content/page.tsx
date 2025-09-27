import { ContentModerationForm } from "@/components/admin/content-moderation-form";

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Post Content</h1>
      <ContentModerationForm />
    </div>
  );
}
