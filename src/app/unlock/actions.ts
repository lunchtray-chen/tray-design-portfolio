"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UNLOCK_COOKIE, UNLOCK_MAX_AGE, checkPassword, createUnlockToken, safeNext } from "@/lib/auth";

export type UnlockState = { error?: string; next?: string };

export async function unlock(_prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const password = String(formData.get("password") ?? "");
  if (!(await checkPassword(password))) {
    // A small delay makes guessing slower without needing a rate-limit store.
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That’s not it — try again, or email me for access." };
  }
  (await cookies()).set(UNLOCK_COOKIE, await createUnlockToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: UNLOCK_MAX_AGE,
  });
  const next = safeNext(formData.get("next"));
  // With JS the form plays the bloom wipe into the case study itself; without it, a plain redirect.
  if (formData.get("js")) return { next };
  redirect(next);
}
