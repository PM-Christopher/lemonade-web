"use client";
import { Button, Label, Input } from "@lemonade/ui";
import React, { useState } from "react";
import { useSetAffiliateCodeMutation } from "@/features/events/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import { labelClass } from "@/lib/ui-classes";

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
      <Label htmlFor="affiliate-code" className={labelClass}>
        Your own code
      </Label>
      <div className="mt-2 flex gap-2">
        <Input
          id="affiliate-code"
          value={value}
          onChange={(event) => setCode(event.target.value)}
          minLength={4}
          maxLength={20}
          pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
          placeholder="e.g. ada-deals"
          className="form-font"
        />
        <Button
          variant="brand"
          className="text-body-s px-4 py-2"
          type="submit"
          disabled={save.isPending || value.trim().length < 4}
        >
          {save.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
      <p className="text-meta text-text-grey mt-1">
        4 to 20 letters, numbers or dashes. If you change it, the old custom link stops working.
      </p>
    </form>
  );
}
