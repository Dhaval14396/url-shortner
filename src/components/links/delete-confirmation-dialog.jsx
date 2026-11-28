"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Loader2, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function DeleteConfirmationDialog({
  linkId,
  onConfirm,
  isLinkDetailsPage,
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLinkDelete = async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Check your connection and try again.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await onConfirm(linkId);
      if (res && res.error) {
        return;
      }
      setOpen(false);

      if (isLinkDetailsPage) {
        router.replace("/dashboard");
      } else {
        router.refresh();
      }
    } catch {
      toast.error("You're offline. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline-danger"
              size="icon"
              aria-label="Delete link"
              className="size-11 rounded-2xl cursor-pointer hover:border-duo-red shrink-0"
            >
              <Trash2 className="size-5 text-duo-red" />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Delete link</TooltipContent>
      </Tooltip>

      <AlertDialogContent className="max-w-md w-full">
        <AlertDialogHeader>
          <div className="size-12 rounded-2xl bg-duo-tint-error-bg border-2 border-duo-red flex items-center justify-center text-duo-red mb-2 shrink-0">
            <AlertTriangle className="size-6 stroke-[2.5]" />
          </div>
          <AlertDialogTitle className="text-2xl font-black text-eel">
            Delete this link?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-wolf text-base font-semibold">
            This action cannot be undone. Any traffic to this short link will no longer redirect.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="pt-3">
          <AlertDialogCancel disabled={isLoading} className="w-full sm:w-auto">
            Nevermind
          </AlertDialogCancel>

          <Button
            onClick={handleLinkDelete}
            disabled={isLoading}
            variant="destructive"
            className="w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-5 animate-spin mr-1" aria-hidden="true" />
                Deleting
              </>
            ) : (
              "Yes, Delete"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
