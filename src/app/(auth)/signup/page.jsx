"use client";

import { Suspense, useState } from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, UserPlus, WifiOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useSlowNetwork } from "@/hooks/use-slow-network";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { PasswordInput } from "@/components/auth/password-input";

import { signUpUser } from "@/lib/auth/actions";
import { validateRedirectTo } from "@/lib/auth/constants";
import { signupSchema } from "@/lib/auth/validation";

function SignupForm() {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const slowNetwork = useSlowNetwork(loading);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = validateRedirectTo(searchParams.get("redirectTo"));

  const form = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values) => {
    // Immediate offline check
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setServerError("You're offline. Check your connection and try again.");
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      const result = await signUpUser(values);

      if (result.error) {
        setLoading(false);
        if (result.error.code === "USERNAME_TAKEN") {
          form.setError("username", { message: "That username is taken" });
        } else if (result.error.code === "NETWORK") {
          setServerError("You're offline. Check your connection and try again.");
        } else if (
          result.error.code === "VALIDATION_ERROR" &&
          result.error.message.toLowerCase().includes("username")
        ) {
          form.setError("username", { message: result.error.message });
        } else {
          setServerError(result.error.message);
        }
        return;
      }

      toast.success("Account created successfully!");
      router.refresh();
      router.push(redirectTo);
    } catch {
      setLoading(false);
      setServerError("You're offline. Check your connection and try again.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8 sm:py-12 bg-polar">
      <Card className="w-full max-w-[420px] shadow-[0_6px_0_#E5E5E5] p-6 sm:p-8 space-y-6">
        <CardHeader className="text-center p-0 space-y-2">
          <div className="size-14 rounded-2xl bg-duo-tint-success-bg border-2 border-duo-green flex items-center justify-center text-duo-green-dark mx-auto shadow-[0_3px_0_#58A700]">
            <UserPlus className="size-7 stroke-[2.5]" />
          </div>
          <CardTitle className="text-3xl font-black text-eel tracking-tight">
            Sign Up
          </CardTitle>
          <CardDescription className="text-wolf text-sm font-semibold">
            Choose a username and password to get started. No email needed!
          </CardDescription>
        </CardHeader>

        {serverError && (
          <div
            role="alert"
            className="bg-duo-tint-error-bg border-2 border-duo-red text-duo-red-dark rounded-2xl p-4 text-sm font-bold flex items-center gap-2.5"
          >
            {serverError.includes("offline") ? (
              <WifiOff className="size-5 shrink-0 text-duo-red" />
            ) : (
              <AlertCircle className="size-5 shrink-0 text-duo-red" />
            )}
            <span>{serverError}</span>
          </div>
        )}

        {/* Slow Network Feedback */}
        {slowNetwork && loading && (
          <div
            role="status"
            className="bg-duo-tint-info-bg border-2 border-duo-tint-info-border text-duo-blue-dark rounded-2xl p-3 text-xs font-bold flex items-center gap-2"
          >
            <Loader2 className="size-4 animate-spin text-duo-blue shrink-0" aria-hidden="true" />
            <span>This is taking longer than usual. Please hold on.</span>
          </div>
        )}

        <CardContent className="p-0">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Username Field */}
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input
                        autoFocus
                        placeholder="e.g. hero_user"
                        autoComplete="username"
                        disabled={loading}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          if (serverError) setServerError("");
                          form.clearErrors("username");
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      3 to 20 characters, lowercase letters, numbers, and underscores.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password Field */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <PasswordInput
                      field={field}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      disabled={loading}
                      onValueChange={() => {
                        if (serverError) setServerError("");
                        form.clearErrors("password");
                        if (form.getFieldState("confirmPassword").isTouched) {
                          form.trigger("confirmPassword");
                        }
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Confirm Password Field */}
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <PasswordInput
                      field={field}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      disabled={loading}
                      ariaLabelShow="Show confirm password"
                      ariaLabelHide="Hide confirm password"
                      onValueChange={() => {
                        if (serverError) setServerError("");
                        form.clearErrors("confirmPassword");
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  variant="default"
                  size="lg"
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-5 animate-spin mr-1.5" aria-hidden="true" />
                      Creating account
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </div>
            </form>
          </Form>

          {/* Switch to Login */}
          <div className="text-center pt-6 border-t-2 border-swan mt-6">
            <p className="text-sm font-semibold text-wolf">
              Already have an account?{" "}
              <Link
                href={`/login${searchParams.get("redirectTo") ? `?redirectTo=${encodeURIComponent(searchParams.get("redirectTo"))}` : ""}`}
                className="text-duo-blue font-extrabold hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
          <div className="flex items-center gap-2 text-wolf font-bold">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
            <span>Loading</span>
          </div>
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
