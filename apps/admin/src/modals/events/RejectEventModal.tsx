import React, { useState } from "react";
import { XIcon } from "lucide-react";
import { Dialog, DialogContentBare, DialogTitle, Textarea, Button } from "@lemonade/ui";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useRejectEventMutation } from "@/features/events/mutations";
import { textareaClass } from "@/lib/ui-classes";

interface RejectEventModalProps {
  isOpen: boolean;
  toggle: () => void;
  id?: string | number;
}

// Mirrors backend's RejectSubmissionRequest exactly (app/Http/Requests/
// Admin/RejectSubmissionRequest.php): 'reason' => ['string', 'required',
// 'min:3', 'max:1000'].
const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 1000;

function RejectEventModal({ isOpen, toggle, id }: RejectEventModalProps) {
  const [reason, setReason] = useState("");
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const rejectEventMutation = useRejectEventMutation(id);

  const trimmedReason = reason.trim();
  const isValid =
    trimmedReason.length >= MIN_REASON_LENGTH && trimmedReason.length <= MAX_REASON_LENGTH;

  const handleClose = () => {
    setReason("");
    toggle();
  };

  const submitAction = () => {
    if (isLoggedIn && id && isValid) {
      rejectEventMutation.mutate(trimmedReason, {
        onSuccess: () => {
          handleClose();
        },
      });
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">Reject event</DialogTitle>
        <div className="w-90 rounded-xl bg-white pt-4 pb-1">
          <div className={"px-4 py-1"}>
            <div className="flex items-center justify-between">
              <p className="text-body-xl font-sans font-semibold">Reject event</p>
              <div className="cursor-pointer" onClick={handleClose}>
                <XIcon />
              </div>
            </div>
          </div>
          <div className={"flex flex-col gap-4 px-4 py-4"}>
            <p className={"text-light-black text-body-s font-normal"}>
              The organiser will see this reason and can resubmit the event for review.
            </p>
            <p className={"text-text-grey text-body-s font-normal"}>Reason</p>
            <Textarea
              className={`${textareaClass} resize-none`}
              placeholder="e.g. Missing venue details"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={MAX_REASON_LENGTH}
            />
            {reason.length > 0 && !isValid ? (
              <p className="text-red-1 text-meta leading-normal">
                Reason must be between {MIN_REASON_LENGTH} and {MAX_REASON_LENGTH} characters.
              </p>
            ) : null}
            <div className={"flex justify-between gap-2.5"}>
              <Button variant="outline" size="xl" className="w-39" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="xl"
                className="min-w-0 flex-1 sm:w-39 sm:flex-none"
                onClick={submitAction}
                disabled={!isValid || rejectEventMutation.isPending}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
}

export default RejectEventModal;
