"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UNLOCK_COOKIE, UNLOCK_MAX_AGE, checkPassword, createUnlockToken, safeNext } from "@/lib/auth";

export type UnlockState = { error?: string };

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
  redirect(safeNext(formData.get("next")));
}
