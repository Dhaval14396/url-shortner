"use server";

import { revalidatePath } from "next/cache";

import {
  createLink as dbCreateLink,
  deleteLink as dbDeleteLink,
} from "@/lib/data/links";

// Creates a new shortened link for the authenticated user
export async function createLink(titleOrParams, original_link, slug) {
  const params = typeof titleOrParams === "object" && titleOrParams !== null
    ? titleOrParams
    : { title: titleOrParams, original_link, slug };

  const result = await dbCreateLink(params);

  if (!result.error) {
    revalidatePath("/dashboard");
  }

  return result;
}

// Deletes a link owned by the authenticated user
export async function deleteLinkById(id) {
  const result = await dbDeleteLink(id);

  if (!result.error) {
    revalidatePath("/dashboard");
  }

  return result;
}
