"use client";
import React, { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle } from "@lemonade/ui";
import { useReportContentMutation } from "@/features/connect/mutations";
import { useReportCategoriesQuery } from "@/features/tribes/queries";
import type { ReportContentPayload } from "@/features/connect/api";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

type ReportButtonProps = {
  type: ReportContentPayload["type"];
  contentId: string;
  // What is being reported, such as "story".
  noun: string;
  className?: string;
  // Tells the page when the report window opens or closes, e.g. to pause a story.
  onOpenChange?: (open: boolean) => void;
};

function ReportForm({
  type,
  contentId,
  noun,
  onClose,
}: ReportButtonProps & { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { data } = useReportCategoriesQuery();
  const report = useReportContentMutation();
  const [reason, setReason] = useState("");
  const categories = data?.categories ?? [];

  const toast = (message: string, kind: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type: kind }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    report.mutate(
      { type, content_id: contentId, reason },
      {
        onSuccess: () => {
          toast("Report sent. Thanks for keeping the platform safe.", "success");
          onClose();
        },
        onError: (error) => toast(errorMessage(error, "We couldn't send your report."), "error"),
      },
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-body-s mb-2">What is wrong with this {noun}?</legend>
        {categories.map((category) => (
          <label key={category.id} className="text-body-s flex items-center gap-2">
            <input
              type="radio"
              name="reason"
              value={category.name}
              checked={reason === category.name}
              onChange={() => setReason(category.name)}
            />
            {category.name}
          </label>
        ))}
      </fieldset>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!reason || report.isPending}>
          Send report
        </Button>
      </div>
    </form>
  );
}

export default function ReportButton(props: ReportButtonProps) {
  const [open, setOpen] = useState(false);
  const { onOpenChange } = props;
  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Report this ${props.noun}`}
        className={props.className ?? "text-text-grey text-meta cursor-pointer underline"}
      >
        Report
      </button>
      {open && (
        <Dialog open onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Report {props.noun}</DialogTitle>
            </DialogHeader>
            <ReportForm {...props} onClose={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
