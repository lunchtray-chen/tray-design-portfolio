"use client";

import { useActionState } from "react";
import { unlock, type UnlockState } from "./actions";

export function UnlockForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlock, {});
  return (
    <form action={action} className="unlock__form">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="password" className="t-label">Password</label>
      <div className="unlock__row">
        <input
          id="password" name="password" type="password" required autoFocus autoComplete="current-password"
          className="unlock__input" aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? "unlock-error" : undefined}
        />
        <button type="submit" className="unlock__submit" disabled={pending}>{pending ? "Checking…" : "Unlock →"}</button>
      </div>
      {state.error && <p id="unlock-error" role="alert" className="unlock__error">{state.error}</p>}
    </form>
  );
}
