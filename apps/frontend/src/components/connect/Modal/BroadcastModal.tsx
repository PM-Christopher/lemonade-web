"use client";
import { textareaClass } from "@/lib/ui-classes";
import React, { useState } from "react";
import { Button, Dialog, DialogContentBare, DialogTitle } from "@lemonade/ui";
import { useBroadcastMutation } from "@/features/connect/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

export default function BroadcastModal({
  followers,
  onClose,
}: {
  followers: number;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const broadcast = useBroadcastMutation();
  const [message, setMessage] = useState("");

  const toast = (text: string, type: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message: text, type }));

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    broadcast.mutate(message.trim(), {
      onSuccess: (result) => {
        toast(
          result.followers > result.recipients
            ? `Sent to your ${result.recipients} newest followers. A paid plan reaches all of them.`
            : `Sent to ${result.recipients} followers`,
          "success",
        );
        onClose();
      },
      onError: (error) => toast(errorMessage(error, "We couldn't send your message."), "error"),
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContentBare className="w-[95vw] max-w-md gap-0 border-0 bg-white p-6">
        <form onSubmit={send} className="flex flex-col gap-4">
          <DialogTitle className="text-body-xl font-semibold">Message your followers</DialogTitle>
          <p className="text-text-grey text-meta">
            Goes to your {followers} followers as a notification. Without a paid plan it reaches
            only your newest followers. You can send up to 3 a day.
          </p>
          <textarea
            aria-label="Message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={300}
            className={`${textareaClass} h-28 resize-none`}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="brand"
              type="submit"

              disabled={!message.trim() || broadcast.isPending}
            >
              <span className="text-white">Send</span>
            </Button>
          </div>
        </form>
      </DialogContentBare>
    </Dialog>
  );
}
