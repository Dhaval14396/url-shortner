"use client";

import { Suspense, useEffect, useState } from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Clock, Loader2, LogIn, WifiOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useSlowNetwork } from "@/hooks/use-slow-network";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { PasswordInput } from "@/components/auth/password-input";

import { signInUser } from "@/lib/auth/actions";
import { validateRedirectTo } from "@/lib/auth/constants";
import { loginSchema } from "@/lib/auth/validation";

function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [cooldownMessage, setCooldownMessage] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const slowNetwork = useSlowNetwork(loading);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = validateRedirectTo(searchParams.get("redirectTo"));
  const isSessionExpired = searchParams.get("expired") === "true";

  // Countdown timer for client cooldown after 5 failed attempts
  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const interval = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setFailedAttempts(0);
          setCooldownMessage("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  const form = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    if (cooldownSeconds > 0) return;

    // Immediate offline check
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setServerError("You're offline. Check your connection and try again.");
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      const result = await signInUser(values);

      if (result.error) {
        setLoading(false);
        if (result.error.code === "NETWORK") {
          setServerError("You're offline. Check your connection and try again.");
        } else if (result.error.code === "RATE_LIMITED") {
          setServerError("Too many attempts. Please wait a few minutes and try again.");
        } else if (result.error.code === "INVALID_CREDENTIALS") {
          const nextFailures = failedAttempts + 1;
          setFailedAttempts(nextFailures);

          if (nextFailures >= 5) {
            setCooldownSeconds(30);
            setCooldownMessage("Too many failed attempts. Please wait 30 seconds before trying again.");
            setServerError("");
          } else {
            setServerError(result.error.message);
          }
        } else {
          setServerError(result.error.message);
        }
        return;
      }

      setFailedAttempts(0);
      setCooldownSeconds(0);
      setCooldownMessage("");
      setServerError("");
      toast.success(`Welcome back, ${result.data?.username || "friend"}!`);
      router.refresh();
      router.push(redirectTo);
    } catch {
      setLoading(false);
      setServerError("You're offline. Check your connection and try again.");
    }
  };

  const isButtonDisabled = loading || cooldownSeconds > 0;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8 sm:py-12 bg-polar">
      <Card className="w-full max-w-[420px] shadow-[0_6px_0_#E5E5E5] p-6 sm:p-8 space-y-6">
        <CardHeader className="text-center p-0 space-y-2">
          <div className="size-14 rounded-2xl bg-duo-tint-info-bg border-2 border-duo-tint-info-border flex items-center justify-center text-duo-blue mx-auto shadow-[0_3px_0_#1899D6]">
            <LogIn className="size-7 stroke-[2.5]" aria-hidden="true" />
          </div>
          <CardTitle className="text-3xl font-black text-eel tracking-tight">
            Log In
          </CardTitle>
          <CardDescription className="text-wolf text-sm font-semibold">
            Enter your username and password to access your links.
          </CardDescription>
        </CardHeader>

        {/* Session Expired Banner */}
        {isSessionExpired && !serverError && (
          <div
            role="alert"
            className="bg-duo-tint-warning-bg border-2 border-duo-orange text-duo-orange-dark rounded-2xl p-4 text-sm font-bold flex items-center gap-2.5"
          >
            <Clock className="size-5 shrink-0 text-duo-orange" />
            <span>Your session has expired. Please log in again.</span>
          </div>
        )}

        {/* Cooldown Info Banner */}
        {cooldownMessage && (
          <div
            role="status"
            aria-live="polite"
            className="bg-duo-tint-info-bg border-2 border-duo-tint-info-border text-duo-blue-dark rounded-2xl p-4 text-sm font-bold flex items-center gap-2.5"
          >
            <Clock className="size-5 shrink-0 text-duo-blue" />
            <span>{cooldownMessage}</span>
          </div>
        )}

        {/* Server / Validation / Network Error Banner */}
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
                        placeholder="e.g. alex_short"
                        autoComplete="username"
                        disabled={isButtonDisabled}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          if (serverError) setServerError("");
                          form.clearErrors("username");
                        }}
                      />
                    </FormControl>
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
                      placeholder="Your password"
                      autoComplete="current-password"
                      disabled={isButtonDisabled}
                      onValueChange={() => {
                        if (serverError) setServerError("");
                        form.clearErrors("password");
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
                  disabled={isButtonDisabled}
                  variant="default"
                  size="lg"
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-5 animate-spin mr-1.5" aria-hidden="true" />
                      Logging in
                    </>
                  ) : cooldownSeconds > 0 ? (
                    `Please wait (${cooldownSeconds}s)`
                  ) : (
                    "Log In"
                  )}
                </Button>
              </div>
            </form>
          </Form>

          {/* Switch to Signup */}
          <div className="text-center pt-6 border-t-2 border-swan mt-6">
            <p className="text-sm font-semibold text-wolf">
              Don&apos;t have an account?{" "}
              <Link
                href={`/signup${searchParams.get("redirectTo") ? `?redirectTo=${encodeURIComponent(searchParams.get("redirectTo"))}` : ""}`}
                className="text-duo-blue font-extrabold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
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
      <LoginForm />
    </Suspense>
  );
}
