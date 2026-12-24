"use client";
import React, { useState } from "react";
import { XIcon } from "lucide-react";
import { Dialog, DialogContentBare, DialogTitle, Textarea } from "@lemonade/ui";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useRejectBusinessMutation } from "@/features/businesses/mutations";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";

interface RejectModalProps {
  isOpen: boolean;
  toggle: () => void;
  id: string;
}

// Mirrors RejectSubmissionRequest's `reason` rule (required string,
// 3-1000 chars) for responsiveness only — the backend is still the real
// validator, so submission still goes through even if this check somehow
// drifts from it.
const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 1000;

function RejectModal({ isOpen, toggle, id }: RejectModalProps) {
  const [reason, setReason] = useState("");
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const rejectBusinessMutation = useRejectBusinessMutation(id);

  const trimmedLength = reason.trim().length;
  const isReasonValid = trimmedLength >= MIN_REASON_LENGTH && trimmedLength <= MAX_REASON_LENGTH;

  const submitAction = () => {
    if (!isLoggedIn || !isReasonValid) return;
    rejectBusinessMutation.mutate(
      { reason: reason.trim() },
      {
        onSuccess: () => {
          dispatch(
            updateToastifyReducer({
              show: true,
              message: apiMessage("Business rejected"),
              type: "success",
            }),
          );
          setReason("");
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
      },
    );
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) toggle();
      }}
    >
      <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">Reject business</DialogTitle>
        <div className="w-90 rounded-xl bg-white pt-4 pb-1">
          <div className={"px-4 py-1"}>
            <div className="flex items-center justify-between">
              <p className="text-body-xl font-sans font-semibold">Reject business</p>
              <div className="cursor-pointer" onClick={toggle}>
                <XIcon />
              </div>
            </div>
          </div>
          <div className={"flex flex-col gap-4 px-4 py-4"}>
            <p className={"text-light-black text-body-s font-normal"}>
              Are you sure you want to reject this listing? The owner will see your reason.
            </p>
            <p className={"text-text-grey text-body-s font-normal"}>
              Reason <span className="text-red-1">*</span>
            </p>
            <Textarea
              className="bg-light-grey min-h-24 rounded-xl"
              placeholder="Explain why this listing is being rejected..."
              aria-required="true"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={MAX_REASON_LENGTH}
            />
            <p className={"text-text-grey text-meta"}>
              A reason is required. Say what to fix or what extra information you need.
            </p>
            <div className={"flex justify-between gap-2.5"}>
              <button
                className={"border-light-grey-50 h-12 w-39 rounded-xl border bg-white"}
                onClick={toggle}
              >
                <p className={"text-body-l font-medium text-black"}>Cancel</p>
              </button>
              <button
                className={
                  "border-red-2 bg-red-1 h-12 w-39 rounded-xl border text-center disabled:opacity-50"
                }
                onClick={submitAction}
                disabled={!isReasonValid}
              >
                <p className={"text-body-l font-medium text-white"}>Reject</p>
              </button>
            </div>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
}

export default RejectModal;
