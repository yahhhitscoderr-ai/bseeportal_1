import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, FilePlus, ArrowRight } from "lucide-react";
import Link from "next/link";

const adminLinks = [
    {
        href: "/admin/users",
        title: "User Management",
        description: "Approve students, assign roles, and manage users.",
        icon: <Users className="h-8 w-8 text-primary" />
    },
    {
        href: "/admin/content",
        title: "Post Content",
        description: "Create announcements, events, and other posts for the news feed.",
        icon: <FilePlus className="h-8 w-8 text-primary" />
    }
];

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-6">Admin Portal</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {adminLinks.map(link => (
            <Card key={link.href} className="flex flex-col">
                <CardHeader className="flex flex-row items-center gap-4">
                    {link.icon}
                    <div>
                        <CardTitle>{link.title}</CardTitle>
                        <CardDescription>{link.description}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow" />
                <div className="p-6 pt-0">
                    <Button asChild>
                        <Link href={link.href}>
                            Go to section <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </Card>
        ))}
      </div>
    </div>
  );
}
