"use client";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { validateDestinationUrl } from "@/lib/url";

const heroFormSchema = z.object({
  url: z
    .string()
    .min(1, { message: "Please enter a URL to shorten." })
    .refine((val) => validateDestinationUrl(val).valid, {
      message: "Please enter a valid HTTP or HTTPS URL (e.g. https://example.com).",
    }),
});

export default function HeroUrlForm() {
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(heroFormSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      url: "",
    },
  });

  const onSubmit = (values) => {
    const encodedUrl = encodeURIComponent(values.url.trim());
    router.push(`/dashboard?url=${encodedUrl}`);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col sm:flex-row gap-3 pt-2 max-w-xl mx-auto lg:mx-0"
      >
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  placeholder="Paste your long link here"
                  aria-label="Paste long URL to shorten"
                  className="h-14 px-4 sm:px-5 text-base sm:text-lg rounded-2xl bg-polar border-2 border-swan font-bold text-eel placeholder:text-hare focus:bg-white focus:border-duo-blue shadow-duo-card-sm"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    form.clearErrors("url");
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          variant="default"
          size="lg"
          className="h-14 px-6 sm:px-8 rounded-2xl text-base font-black tracking-wider uppercase shrink-0 w-full sm:w-auto"
        >
          Shorten
          <ArrowRight className="size-5 ml-1" strokeWidth={2.5} aria-hidden="true" />
        </Button>
      </form>
    </Form>
  );
}
