
"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PlaceHolderImages, ImagePlaceholder } from "@/lib/placeholder-images";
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
  const [isSaving, startSaveTransition] = useTransition();
  
  const baseAvatarImages = PlaceHolderImages.filter(img => img.id.startsWith("avatar-"));
  const [avatarImages, setAvatarImages] = useState<ImagePlaceholder[]>(baseAvatarImages);

  useEffect(() => {
    if (isOpen && user?.avatarUrl && !baseAvatarImages.some(img => img.imageUrl === user.avatarUrl)) {
        const currentUserAvatar: ImagePlaceholder = {
            id: 'current-user-avatar',
            description: 'Your current avatar',
            imageUrl: user.avatarUrl,
            imageHint: 'current avatar'
        };
        if (!avatarImages.some(img => img.imageUrl === user.avatarUrl)) {
           setAvatarImages(prev => [currentUserAvatar, ...prev]);
        }
    }
    if(isOpen) {
       setSelectedAvatar(user?.avatarUrl || "");
    }
  }, [isOpen, user?.avatarUrl]);

  const handleSaveAvatar = () => {
    if (!user || !selectedAvatar || selectedAvatar === user.avatarUrl) {
      onOpenChange(false);
      return;
    }

    startSaveTransition(async () => {
      const result = await updateAvatarAction({ userId: user.id, avatarUrl: selectedAvatar });
      if (result.success) {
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
          title: "Error Updating Avatar",
          description: result.error,
          variant: "destructive",
        });
      }
    });
  };

  const isPending = isSaving;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose Your Avatar</DialogTitle>
          <DialogDescription>
            Select an image from the gallery to set as your new profile picture.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 py-4 max-h-[50vh] overflow-y-auto border-t mt-4">
          {avatarImages.map((image) => (
            <div
              key={image.id}
              className="relative cursor-pointer group"
              onClick={() => !isPending && setSelectedAvatar(image.imageUrl)}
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
        <DialogFooter>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>Cancel</Button>
            <Button onClick={handleSaveAvatar} disabled={isPending || selectedAvatar === user?.avatarUrl}>
                {isSaving ? "Saving..." : "Save Selection"}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
