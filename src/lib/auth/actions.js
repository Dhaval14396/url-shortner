"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toAuthError } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";

import { usernameToEmail } from "./constants";
import { loginSchema, signupSchema, validateUsername } from "./validation";

// Signs up a new user with a username and password
export async function signUpUser({ username, password, confirmPassword }) {
  try {
    // Validates username using the shared validator
    const userCheck = validateUsername(username);
    if (!userCheck.valid) {
      return {
        data: null,
        error: toAuthError({ code: "VALIDATION_ERROR", message: userCheck.error }),
      };
    }

    // Validates inputs against the signup schema
    const validation = signupSchema.safeParse({ username, password, confirmPassword });
    if (!validation.success) {
      const firstError = validation.error.errors[0];
      return {
        data: null,
        error: toAuthError({ code: "VALIDATION_ERROR", message: firstError.message }),
      };
    }

    const cleanUsername = userCheck.value;
    const email = usernameToEmail(cleanUsername);

    const supabase = await createClient();

    // Calls Supabase Auth with mapped internal email and user metadata
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: cleanUsername,
        },
      },
    });

    if (error) {
      return {
        data: null,
        error: toAuthError(error, "Failed to create account. Please check your credentials."),
      };
    }

    // Revalidates layout cache so navbar updates immediately
    revalidatePath("/", "layout");

    return {
      data: {
        id: data.user?.id,
        username: cleanUsername,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: toAuthError(err, "Failed to connect to authentication service."),
    };
  }
}

// Signs in an existing user with username and password
export async function signInUser({ username, password }) {
  try {
    // Validates username using the shared validator
    const userCheck = validateUsername(username);
    if (!userCheck.valid) {
      return {
        data: null,
        error: toAuthError({ code: "VALIDATION_ERROR", message: userCheck.error }),
      };
    }

    // Validates login credentials
    const validation = loginSchema.safeParse({ username, password });
    if (!validation.success) {
      return {
        data: null,
        error: toAuthError({ code: "INVALID_CREDENTIALS", message: "Invalid username or password." }),
      };
    }

    const cleanUsername = userCheck.value;
    const email = usernameToEmail(cleanUsername);

    const supabase = await createClient();

    // Authenticates user with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        data: null,
        error: toAuthError(error, "Invalid username or password."),
      };
    }

    // Revalidates layout cache so navbar updates immediately
    revalidatePath("/", "layout");

    return {
      data: {
        id: data.user?.id,
        username: data.user?.user_metadata?.username || cleanUsername,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: toAuthError(err, "Could not complete sign in. Please try again."),
    };
  }
}

// Signs out the currently authenticated user for this browser session only and redirects to login
export async function signOutUser() {
  let signOutError = null;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      signOutError = toAuthError(error, "Failed to log out.");
    }
  } catch (err) {
    signOutError = toAuthError(err, "Could not sign out.");
  }

  if (signOutError) {
    return { data: false, error: signOutError };
  }

  // Revalidates layout cache and redirects to login with clean initial state
  revalidatePath("/", "layout");
  redirect("/login");
}

// Retrieves the current authenticated user on the server
export async function getCurrentUser() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { user: null };

    return {
      user: {
        id: user.id,
        username: user.user_metadata?.username || user.email?.split("@")[0] || "User",
        email: user.email,
      },
    };
  } catch {
    return { user: null };
  }
}
