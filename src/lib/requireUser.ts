import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { UserDTO } from "@/lib/api/types";

/**
 * Authoritative auth check for a server component. The middleware only sees whether a session
 * cookie exists, which says nothing about whether it is valid — and Spring used to hand one
 * out to anonymous visitors, which made that gate open for everyone. Asking the API is the
 * only answer that cannot be faked from the browser.
 */
export async function requireUser(): Promise<UserDTO> {
  try {
    return await getCurrentUser();
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect("/login");
    }
    throw err;
  }
}
