"use client";
import React, { useState } from "react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle } from "@lemonade/ui";
import {
  useDecideIdentityMutation,
  useIdentityDetailQuery,
  useIdentityListQuery,
} from "@/features/identity/queries";
import type { IdentityStatus } from "@/features/identity/api";
import { useCurrentAdminQuery } from "@/features/authentication/queries";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import { errorMessage } from "@/lib/api-error";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import type { AppDispatch } from "@/redux/store";

const STATUSES: IdentityStatus[] = ["approved", "pending", "rejected"];

// Identity records. Rejecting one holds the user's ticket money again. Full numbers show only when opened.
export default function IdentityChecksClient() {
  const dispatch = useDispatch<AppDispatch>();
  const [status, setStatus] = useState<IdentityStatus>("approved");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const list = useIdentityListQuery(status, page);
  const detail = useIdentityDetailQuery(openId);
  const decide = useDecideIdentityMutation();
  const { data: admin } = useCurrentAdminQuery();
  const canDecide = admin?.permissions.includes(ADMIN_PERMISSIONS.identityDecide) ?? false;
  const record = detail.data?.verification;
  const pages = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.per_page)) : 1;

  const close = () => {
    setOpenId(null);
    setReason("");
  };

  const send = (rejectReason?: string) => {
    if (!openId) return;
    decide.mutate(
      { id: openId, reason: rejectReason },
      {
        onSuccess: () => {
          dispatch(
            updateToastifyReducer({
              show: true,
              message: rejectReason === undefined ? "Identity approved" : "Identity rejected",
              type: "success",
            }),
          );
          close();
        },
        onError: (error) =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(error, "Couldn't save the decision."),
              type: "error",
            }),
          ),
      },
    );
  };

  return (
    <section className="flex flex-col gap-4 p-4">
      <h1 className="text-lg font-semibold">Identity checks</h1>
      <div className="flex gap-2">
        {STATUSES.map((value) => (
          <Button
            key={value}
            variant={status === value ? "default" : "outline"}
            className="capitalize"
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
          >
            {value}
          </Button>
        ))}
      </div>

      {list.isLoading && <p className="text-sm text-gray-500">Loading...</p>}
      {list.isError && <p className="text-sm text-red-600">Couldn&apos;t load the list.</p>}
      {list.data?.items.length === 0 && <p className="text-sm text-gray-500">Nothing here.</p>}

      <ul className="flex flex-col divide-y rounded-xl bg-white">
        {list.data?.items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-semibold">{item.business_name ?? item.user.fullname}</p>
              <p className="truncate text-sm text-gray-500">
                {item.user.email} · {item.type} · sent{" "}
                {dayjs(item.submitted_at).format("D MMM YYYY, h:mm A")}
              </p>
            </div>
            {canDecide && (
              <Button variant="outline" onClick={() => setOpenId(item.id)}>
                Review
              </Button>
            )}
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm">
            Page {page} of {pages}
          </span>
          <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}

      <Dialog open={openId !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review identity</DialogTitle>
          </DialogHeader>
          {detail.isLoading && <p className="text-sm text-gray-500">Loading...</p>}
          {detail.isError && <p className="text-sm text-red-600">Couldn&apos;t load this one.</p>}
          {record && (
            <div className="flex flex-col gap-3 text-sm">
              <p>
                {record.user.fullname} ({record.user.email})
              </p>
              {record.type === "business" && (
                <p>
                  {record.business_name}, registration {record.registration_number}. Contact:{" "}
                  {record.contact_name}
                </p>
              )}
              <p>
                BVN: <span className="font-mono">{record.bvn}</span>
                {record.bvn_used_elsewhere && (
                  <span className="ml-2 text-red-600">Also used on another account</span>
                )}
              </p>
              <p>
                NIN: <span className="font-mono">{record.nin}</span>
                {record.nin_used_elsewhere && (
                  <span className="ml-2 text-red-600">Also used on another account</span>
                )}
              </p>
              {record.status === "rejected" && <p>Rejected: {record.rejection_reason}</p>}
              {record.status !== "rejected" && (
                <>
                  <textarea
                    aria-label="Reason for rejecting"
                    placeholder="Reason (needed to reject)"
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="h-20 rounded-md border p-2"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      disabled={!reason.trim() || decide.isPending}
                      onClick={() => send(reason.trim())}
                    >
                      Reject
                    </Button>
                    {record.status === "pending" && (
                      <Button disabled={decide.isPending} onClick={() => send()}>
                        Approve
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
