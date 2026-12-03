"use client";
import React, { useState } from "react";
import { Input, FieldError } from "@lemonade/ui";
import { useChangeSignupEmailMutation } from "@/features/authentication/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

/** Lets someone who mistyped their email at signup correct it. */
export function ChangeEmailForm({ onChanged }: { onChanged: (email: string) => void }) {
  const dispatch = useAppDispatch();
  const mutation = useChangeSignupEmailMutation();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    mutation.mutate(email.trim(), {
      onSuccess: (result) => {
        onChanged(result.email);
        setIsOpen(false);
        setEmail("");
        dispatch(
          updateToastifyReducer({
            show: true,
            message: `We sent a new code to ${result.email}`,
            type: "success",
          }),
        );
      },
    });
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className="text-light-green text-body-s mt-4 self-center font-sans font-semibold"
        onClick={() => setIsOpen(true)}
      >
        Wrong email? Change it
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 flex w-full flex-col gap-2">
      <Input
        type="email"
        required
        aria-label="New email address"
        placeholder="Enter the correct email"
        className="form-font bg-light_grey h-12 rounded-xl border-0"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <FieldError
        message={
          mutation.error ? errorMessage(mutation.error, "Could not change email") : undefined
        }
      />
      <div className="flex justify-end gap-3">
        <button
          type="button"
          className="text-text-grey text-body-s"
          onClick={() => setIsOpen(false)}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending || !email.trim()}
          className="bg-light-green text-body-s rounded-xl px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {mutation.isPending ? "Saving..." : "Update email"}
        </button>
      </div>
    </form>
  );
}
