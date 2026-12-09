"use client";
import React, { useState } from "react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { XIcon } from "lucide-react";
import { Button, Dialog, DialogContentBare, DialogTitle, Label } from "@lemonade/ui";
import {
  useDecideIdentityMutation,
  useIdentityDetailQuery,
  useIdentityListQuery,
} from "@/features/identity/queries";
import type { IdentityHistoryItem, IdentityStatus } from "@/features/identity/api";
import { useHasPermission } from "@/features/authentication/queries";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import { errorMessage } from "@/lib/api-error";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import type { AppDispatch } from "@/redux/store";
import { Avatar } from "@/components/global/Avatar";
import PaginationComp from "@/components/global/Pagination";
import { PillTabs } from "@/components/global/PillTabs";
import { GetStatusClass } from "@/utils/helper";

const STATUSES: IdentityStatus[] = ["pending", "approved", "rejected"];
const TABLE_HEADERS = ["Name", "Email", "Type", "Sent", "Status", "Action"];

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-text-grey text-body-s">{label}</dt>
      <dd className="text-body-s font-medium">{children}</dd>
    </>
  );
}

const FIELD_LABELS: Record<string, string> = {
  type: "Type",
  bvn: "BVN",
  nin: "NIN",
  business_name: "Business name",
  registration_number: "Registration no.",
  contact_name: "Contact person",
};

// Every try and decision in order, with the fields that changed since the last try.
function History({ items }: { items: IdentityHistoryItem[] }) {
  return (
    <div className="grid gap-2">
      <p className="text-text-grey text-body-s">History</p>
      <ol className="border-grey-20 flex flex-col gap-3 rounded-xl border p-4">
        {items.map((item, index) => (
          <li key={`${item.event}-${index}`} className="text-body-s flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium capitalize">
                {item.event === "submitted"
                  ? index === 0
                    ? "Details sent"
                    : "Sent again"
                  : item.event}
                {item.event !== "submitted" && item.admin ? ` by ${item.admin}` : ""}
              </span>
              <span className="text-text-grey text-xs">
                {dayjs(item.at).format("D MMM YYYY, h:mm A")}
              </span>
            </div>
            {item.event === "rejected" && item.reason && (
              <p className="text-red-1">Reason: {item.reason}</p>
            )}
            {item.event === "submitted" && index > 0 && (
              <p className="text-text-grey">
                {item.changed.length === 0
                  ? "Same details as before."
                  : `Changed: ${item.changed
                      .map(
                        (field) =>
                          `${FIELD_LABELS[field] ?? field} (${item.details[field as keyof typeof item.details] ?? "none"})`,
                      )
                      .join(", ")}`}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ReuseWarning() {
  return (
    <span className="text-red-1 ml-2 rounded-lg bg-red-50 px-2 py-0.5 text-xs font-medium">
      Also used on another account
    </span>
  );
}

// Identity records. Rejecting one holds the user's ticket money again. Full numbers show only when opened.
export default function IdentityChecksClient() {
  const dispatch = useDispatch<AppDispatch>();
  const [status, setStatus] = useState<IdentityStatus>("pending");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const list = useIdentityListQuery(status, page);
  const detail = useIdentityDetailQuery(openId);
  const decide = useDecideIdentityMutation();
  const canDecide = useHasPermission(ADMIN_PERMISSIONS.identityDecide);
  const record = detail.data?.verification;
  const history = detail.data?.history ?? [];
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

  const items = list.data?.items ?? [];
  const statusLabel = (value: IdentityStatus) => value.charAt(0).toUpperCase() + value.slice(1);

  return (
    <section className="mt-6 flex flex-col gap-5">
      <div className="flex items-center justify-between px-5">
        <p className="font-semiBold text-body-l">{list.data?.total ?? 0} Identity checks</p>
      </div>
      <div className="flex flex-col px-5">
        <div className="border-grey-20 rounded-xl border bg-white">
          <PillTabs
            items={STATUSES.map((value) => ({ key: value, label: statusLabel(value) }))}
            active={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          <div className="mt-2">
            <table className="min-w-full table-auto border-collapse">
              <thead>
                <tr className="bg-mid-grey">
                  {TABLE_HEADERS.map((header) => (
                    <th
                      className="font-semiBold text-text-grey text-meta p-4 text-left leading-normal"
                      key={header}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item) => (
                    <tr key={item.id} className="border-grey-20 h-18 border-b">
                      <td className="p-4 font-sans text-sm font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar name={item.user.fullname} image={item.user.avatar} />
                          <span>{item.business_name ?? item.user.fullname ?? "N/A"}</span>
                        </div>
                      </td>
                      <td className="p-4 font-sans text-sm font-medium">
                        {item.user.email ?? "N/A"}
                      </td>
                      <td className="p-4 font-sans text-sm font-medium capitalize">{item.type}</td>
                      <td className="p-4 font-sans text-sm font-medium">
                        {dayjs(item.submitted_at).format("DD MMM, YYYY hh:mm A")}
                      </td>
                      <td
                        className={`p-4 font-sans text-sm font-medium ${GetStatusClass(
                          item.status === "approved" ? "Successful" : statusLabel(item.status),
                        )}`}
                      >
                        {statusLabel(item.status)}
                      </td>
                      <td className="p-4 font-sans text-sm font-medium">
                        {canDecide && (
                          <Button
                            variant="outline"
                            className="border-grey-20 h-9 rounded-xl border bg-white px-4 font-semibold"
                            onClick={() => setOpenId(item.id)}
                          >
                            Review
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={TABLE_HEADERS.length}
                      className="p-4 text-center text-sm text-gray-500"
                    >
                      {list.isLoading
                        ? "Loading..."
                        : list.isError
                          ? "Couldn't load the list."
                          : "Nothing here."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <PaginationComp
              currentPage={page}
              totalPages={pages}
              onPageChange={setPage}
              perPage={list.data?.per_page ?? 20}
            />
          </div>
        </div>
      </div>

      <Dialog open={openId !== null} onOpenChange={(open) => !open && close()}>
        <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">Review identity</DialogTitle>
          <div className="flex max-h-[92vh] w-130 max-w-[94vw] flex-col rounded-xl bg-white">
            <div className="border-b-grey-20 flex items-center justify-between border-b p-5">
              <p className="text-body-l font-semibold">Review identity</p>
              <button type="button" aria-label="Close" className="cursor-pointer" onClick={close}>
                <XIcon />
              </button>
            </div>
            <div className="flex flex-col gap-5 overflow-y-auto p-5">
              {detail.isLoading && <p className="text-sm text-gray-500">Loading...</p>}
              {detail.isError && (
                <p className="text-sm text-red-600">Couldn&apos;t load this one.</p>
              )}
              {record && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={record.user.fullname} image={record.user.avatar} size="lg" />
                      <div className="min-w-0">
                        <p className="text-body-l truncate font-semibold">{record.user.fullname}</p>
                        <p className="text-text-grey text-body-s truncate">{record.user.email}</p>
                      </div>
                    </div>
                    <span className="bg-mid-grey text-body-s shrink-0 rounded-lg px-2 py-1 font-medium capitalize">
                      {record.type}
                    </span>
                  </div>

                  <dl className="border-grey-20 grid grid-cols-[9rem_1fr] gap-x-4 gap-y-3 rounded-xl border p-4">
                    {record.type === "business" && (
                      <>
                        <Detail label="Business name">{record.business_name}</Detail>
                        <Detail label="Registration no.">{record.registration_number}</Detail>
                        <Detail label="Contact person">{record.contact_name}</Detail>
                      </>
                    )}
                    <Detail label={record.type === "business" ? "Contact's BVN" : "BVN"}>
                      <span className="font-mono">{record.bvn}</span>
                      {record.bvn_used_elsewhere && <ReuseWarning />}
                    </Detail>
                    <Detail label={record.type === "business" ? "Contact's NIN" : "NIN"}>
                      <span className="font-mono">{record.nin}</span>
                      {record.nin_used_elsewhere && <ReuseWarning />}
                    </Detail>
                    <Detail label="Status">
                      <span className="capitalize">{record.status}</span>
                    </Detail>
                    {record.status === "rejected" && (
                      <Detail label="Reason">{record.rejection_reason}</Detail>
                    )}
                  </dl>

                  {history.length > 1 && <History items={history} />}

                  {record.status !== "rejected" && (
                    <div className="grid gap-2">
                      <Label
                        htmlFor="reject-reason"
                        className="text-text-grey text-body-s font-normal"
                      >
                        Reason for rejecting
                      </Label>
                      <textarea
                        id="reject-reason"
                        aria-label="Reason for rejecting"
                        placeholder="Needed only if you reject"
                        maxLength={500}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="form-font bg-light-grey min-h-24 rounded-xl border-0 p-3"
                      />
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="border-t-grey-20 flex justify-end gap-3 border-t p-5">
              <button
                type="button"
                className="border-light-grey-50 h-10 rounded-xl border bg-white px-6"
                onClick={close}
              >
                <p className="text-body-s font-medium text-black">Close</p>
              </button>
              {record && record.status !== "rejected" && (
                <>
                  <button
                    type="button"
                    disabled={!reason.trim() || decide.isPending}
                    onClick={() => send(reason.trim())}
                    className="border-light-grey-50 h-10 rounded-xl border bg-white px-6 disabled:opacity-60"
                  >
                    <p className="text-body-s font-medium text-red-600">Reject</p>
                  </button>
                  {record.status === "pending" && (
                    <button
                      type="button"
                      disabled={decide.isPending}
                      onClick={() => send()}
                      className="border-step-color bg-gradient-green h-10 rounded-xl border px-6 disabled:opacity-60"
                    >
                      <p className="text-body-s font-medium text-white">Approve</p>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </DialogContentBare>
      </Dialog>
    </section>
  );
}
