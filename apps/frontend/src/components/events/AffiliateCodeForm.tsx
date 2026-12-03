"use client";
import React, { useState } from "react";
import { useSetAffiliateCodeMutation } from "@/features/events/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

/** Lets a promotion agent choose the code at the end of their event link. */
export function AffiliateCodeForm({
  eventId,
  current,
}: {
  eventId: number | string;
  current?: string | null;
}) {
  const dispatch = useAppDispatch();
  const save = useSetAffiliateCodeMutation(eventId);
  const [code, setCode] = useState<string>();
  const value = code ?? current ?? "";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    save.mutate(value.trim(), {
      onSuccess: () =>
        dispatch(updateToastifyReducer({ show: true, message: "Code saved", type: "success" })),
      onError: (error) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "Could not save the code"),
            type: "error",
          }),
        ),
    });
  };

  return (
    <form onSubmit={submit} className="mt-4">
      <label htmlFor="affiliate-code" className="text-text-grey text-body-s font-semibold">
        Your own code
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="affiliate-code"
          value={value}
          onChange={(event) => setCode(event.target.value)}
          minLength={4}
          maxLength={20}
          pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
          placeholder="e.g. ada-deals"
          className="text-body-s min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-2"
        />
        <button
          type="submit"
          disabled={save.isPending || value.trim().length < 4}
          className="bg-light-green text-body-s rounded-xl px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {save.isPending ? "Saving..." : "Save"}
        </button>
      </div>
      <p className="text-meta text-text-grey mt-1">
        4 to 20 letters, numbers or dashes. If you change it, the old custom link stops working.
      </p>
    </form>
  );
}
