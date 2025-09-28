"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { updateAvatarAction } from "@/app/profile/actions";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle } from "lucide-react";

interface AvatarGalleryProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AvatarGallery({ isOpen, onOpenChange }: AvatarGalleryProps) {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || "");
  const [isPending, startTransition] = useTransition();

  const avatarImages = PlaceHolderImages.filter(img => img.id.startsWith("avatar-"));

  const handleSaveAvatar = () => {
    if (!user || !selectedAvatar || selectedAvatar === user.avatarUrl) {
      onOpenChange(false);
      return;
    }

    startTransition(async () => {
      const result = await updateAvatarAction({ userId: user.id, avatarUrl: selectedAvatar });
      if (result.success) {
        // Optimistically update the user in the auth context
        if(user) {
          updateUser({ ...user, avatarUrl: selectedAvatar });
        }
        toast({
          title: "Avatar Updated",
          description: "Your new avatar has been saved.",
        });
        onOpenChange(false);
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
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose Your Avatar</DialogTitle>
          <DialogDescription>
            Select an image from the gallery to set as your new profile picture.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 py-4 max-h-[60vh] overflow-y-auto">
          {avatarImages.map((image) => (
            <div
              key={image.id}
              className="relative cursor-pointer group"
              onClick={() => setSelectedAvatar(image.imageUrl)}
            >
              <Image
                src={image.imageUrl}
                alt={image.description}
                width={128}
                height={128}
                className={cn(
                  "rounded-full aspect-square object-cover border-4 transition-all",
                  selectedAvatar === image.imageUrl
                    ? "border-primary"
                    : "border-transparent group-hover:border-primary/50"
                )}
              />
              {selectedAvatar === image.imageUrl && (
                <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1">
                  <CheckCircle className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handleSaveAvatar} disabled={isPending || selectedAvatar === user?.avatarUrl}>
                {isPending ? "Saving..." : "Save"}
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
