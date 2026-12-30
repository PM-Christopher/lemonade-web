"use client";
import { textareaClass } from "@/lib/ui-classes";
import React, { useState } from "react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle } from "@lemonade/ui";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { useProfileListingMutation } from "@/features/user/mutations";

// Hides a profile from Connect, or shows it again.
function ProfileListingModal({
  id,
  delisted,
  toggle,
}: {
  id: string;
  delisted: boolean;
  toggle: () => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const listing = useProfileListingMutation(id);
  const [reason, setReason] = useState("");
  const title = delisted ? "List profile again" : "Delist profile";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    listing.mutate(delisted ? null : reason.trim(), {
      onSuccess: () => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: delisted ? "Profile listed again" : "Profile delisted",
            type: "success",
          }),
        );
        toggle();
      },
      onError: (error) => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: error?.message || "Something went wrong",
            type: "error",
          }),
        );
      },
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && toggle()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <p className="text-body-s">
            {delisted
              ? "This profile will show in Connect search and on the map again."
              : "This profile will be hidden from Connect search, the map and users who are not connected to it. The account keeps working."}
          </p>
          {!delisted && (
            <textarea
              aria-label="Reason"
              placeholder="Reason, sent to the user"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              className={`${textareaClass} h-24 resize-none`}
            />
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={toggle}>
              Cancel
            </Button>
            <Button type="submit" disabled={listing.isPending || (!delisted && !reason.trim())}>
              {title}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ProfileListingModal;
