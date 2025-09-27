import { MessageSquareShare } from "lucide-react";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
        <div className="bg-primary p-2 rounded-lg">
             <MessageSquareShare className="text-primary-foreground h-6 w-6"/>
        </div>
      <h1 className="text-xl font-bold font-headline text-primary">CampusConnect</h1>
    </div>
  );
}
