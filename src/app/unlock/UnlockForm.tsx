"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { wipe } from "@/components/BloomLink";
import { unlock, type UnlockState } from "./actions";

/**
 * Password form. Once it's right, the screen blooms in the study's accent from the Unlock button and the case
 * study plays its entrance, the same as opening it from its card (BloomLink). Without JS the action just redirects.
 */
export function UnlockForm({ next, accent }: { next: string; accent?: string }) {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlock, {});
  const router = useRouter();
  const submit = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!state.next) return;
    const go = () => router.push(state.next!);
    const btn = submit.current;
    if (!accent || !btn || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    const r = btn.getBoundingClientRect();
    wipe(r.left + r.width / 2, r.top + r.height / 2, `var(--${accent})`, go);
  }, [state, accent, router]);

  return (
    <form
      action={(fd: FormData) => { fd.set("js", "1"); action(fd); }}
      className="unlock__form"
    >
      <input type="hidden" name="next" value={next} />
      <label htmlFor="password" className="t-label">Password</label>
      <div className="unlock__row">
        <input
          id="password" name="password" type="password" required autoFocus autoComplete="current-password"
          className="unlock__input" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "unlock-error" : undefined}
        />
        <button ref={submit} type="submit" className="unlock__submit" disabled={pending || !!state.next}>
          {pending ? "Checking…" : "Unlock →"}
        </button>
      </div>
      {state.error && <p id="unlock-error" role="alert" className="unlock__error">{state.error}</p>}
    </form>
  );
}
