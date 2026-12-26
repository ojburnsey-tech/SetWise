"use client";

import { useActionState, type ComponentProps } from "react";
import { caughtTrouble, tellTrouble } from "@/lib/trouble";
import { Notice } from "./field";

type Failure = { error?: string } | undefined;

export function useSafeAction<S extends object | undefined>(action: (state: Awaited<S>, form: FormData) => S | Promise<S>, initial: Awaited<S>) {
  return useActionState<S, FormData>(async (state, form) => {
    try {
      return await action(state, form);
    } catch (error) {
      const trouble = caughtTrouble(error);
      if (trouble.signedOut) tellTrouble(trouble);
      return { error: trouble.text } as S;
    }
  }, initial);
}

export function ActionForm({ failed, ...props }: ComponentProps<"form"> & { failed: boolean }) {
  return <form {...props} onReset={(event) => { if (failed) event.preventDefault(); }} />;
}

export function SafeForm({ action, children, ...props }: Omit<ComponentProps<"form">, "action"> & { action: (form: FormData) => unknown }) {
  const [state, run] = useSafeAction<Failure>(async (_, form) => {
    await action(form);
    return undefined;
  }, undefined);
  return (
    <ActionForm {...props} action={run} failed={Boolean(state?.error)}>
      {children}
      {state?.error ? <div className="mt-2 basis-full"><Notice tone="danger">{state.error}</Notice></div> : null}
    </ActionForm>
  );
}
