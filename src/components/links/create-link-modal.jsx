"use client";

import { useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Link2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { createLink } from "@/lib/actions";

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  original_link: z
    .string()
    .min(1, { message: "URL is required" })
    .url({ message: "Please enter a valid URL" }),
  slug: z.string().optional(),
});

const CreateLinkModal = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(formSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      original_link: "",
      slug: "",
    },
  });

  const { setValue } = form;

  useEffect(() => {
    const url = searchParams.get("url");
    if (!url) return;

    let isValid = true;
    try {
      new URL(url);
    } catch {
      isValid = false;
    }

    if (isValid) {
      setValue("original_link", url);
      queueMicrotask(() => setOpen(true));
    }
  }, [searchParams, setValue]);

  const handleCreate = async ({ title, original_link, slug }) => {
    // Immediate offline check
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("You're offline. Check your connection and try again.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await createLink(title, original_link, slug || undefined);

      if (error) {
        if (error.code === "NETWORK") {
          toast.error("You're offline. Check your connection and try again.");
          return;
        }

        if (error.code === "DUPLICATE") {
          form.setError("slug", { message: error.message });
          return;
        }

        if (error.code === "INVALID_INPUT") {
          if (error.message.toLowerCase().includes("slug")) {
            form.setError("slug", { message: error.message });
            return;
          }
          if (error.message.toLowerCase().includes("url") || error.message.toLowerCase().includes("link")) {
            form.setError("original_link", { message: error.message });
            return;
          }
        }

        if (error.code === "UNAUTHENTICATED") {
          toast.error("Session expired", { description: "Please log in again." });
          router.push("/login?redirectTo=/dashboard&expired=true");
          return;
        }

        toast.error("Failed to create link", {
          description: error.message || "An unexpected error occurred.",
        });
        return;
      }

      toast.success("Nice! Your link is ready.", {
        description: `Slug: /${data?.slug || slug}`,
      });

      form.reset();
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("You're offline. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
          const newParams = new URLSearchParams(searchParams.toString());
          newParams.delete("url");
          router.replace(`?${newParams.toString()}`, { scroll: false });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="default"
          size="default"
          className="w-full sm:w-auto"
        >
          <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
          Create Link
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <span className="size-9 rounded-xl bg-duo-tint-success-bg border-2 border-duo-green flex items-center justify-center text-duo-green-dark shrink-0">
              <Link2 className="size-5 stroke-[2.5]" />
            </span>
            <span>Create New Link</span>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreate)}
            className="space-y-4 pt-1"
          >
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. My Portfolio or Product Launch"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        form.clearErrors("title");
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Original URL */}
            <FormField
              control={form.control}
              name="original_link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/very-long-url"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        form.clearErrors("original_link");
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Custom slug */}
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Slug (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. launch2026"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        form.clearErrors("slug");
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                variant="default"
                className="w-full sm:w-auto min-w-[120px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-5 animate-spin mr-1" aria-hidden="true" />
                    Creating
                  </>
                ) : (
                  "Shorten"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLinkModal;
