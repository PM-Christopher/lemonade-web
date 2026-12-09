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
import PaginationComp from "@/components/global/Pagination";
import { PillTabs } from "@/components/global/PillTabs";
import { GetStatusClass } from "@/utils/helper";

const STATUSES: IdentityStatus[] = ["approved", "pending", "rejected"];
const TABLE_HEADERS = ["Name", "Email", "Type", "Sent", "Status", "Action"];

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

  const items = list.data?.items ?? [];
  const statusLabel = (value: IdentityStatus) => value.charAt(0).toUpperCase() + value.slice(1);

  return (
    <section className="mt-6 flex flex-col gap-5">
      <div className="flex items-center justify-between px-5">
        <p className="font-semiBold text-body-l">{list.data?.total ?? 0} Identity checks</p>
      </div>
      <div className="flex flex-col px-5">
        <div className="border-grey-20 flex flex-col rounded-xl border">
          <PillTabs
            items={STATUSES.map((value) => ({ key: value, label: statusLabel(value) }))}
            active={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          <div className="mt-2 rounded-lg bg-white shadow-md">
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
                        {item.business_name ?? item.user.fullname ?? "N/A"}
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
                    className="form-font bg-light-grey min-h-24 rounded-xl border-0 p-3"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      className="border-grey-20 h-10 rounded-xl border bg-white px-5 font-semibold text-red-600"
                      disabled={!reason.trim() || decide.isPending}
                      onClick={() => send(reason.trim())}
                    >
                      Reject
                    </Button>
                    {record.status === "pending" && (
                      <Button
                        className="border-step-color bg-gradient-green h-10 rounded-xl border px-6 font-semibold text-white"
                        disabled={decide.isPending}
                        onClick={() => send()}
                      >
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
