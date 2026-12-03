"use client";
import React from "react";
import { useJoinRequestsQuery } from "@/features/tribes/queries";
import { useDecideJoinRequestMutation } from "@/features/tribes/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

/** The owner's list of people waiting to get into a private tribe. */
export function JoinRequests({ slug }: { slug: string }) {
  const dispatch = useAppDispatch();
  const requests = useJoinRequestsQuery(slug).data?.requests ?? [];
  const decide = useDecideJoinRequestMutation(slug);

  if (requests.length === 0) return null;

  const answer = (id: string, decision: "approved" | "declined") =>
    decide.mutate(
      { id, decision },
      {
        onError: (error) =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(error, "Could not answer the request"),
              type: "error",
            }),
          ),
      },
    );

  return (
    <section aria-label="Join requests" className="mb-4 rounded-xl bg-white p-4 shadow-sm">
      <p className="text-body-s font-semibold">Join requests ({requests.length})</p>
      <ul className="mt-2 divide-y divide-gray-100">
        {requests.map((request) => (
          <li key={request.id} className="flex items-center justify-between gap-3 py-2">
            <span className="text-body-s min-w-0 truncate">
              {request.user.fullname}
              {request.user.username && ` (@${request.user.username})`}
            </span>
            <span className="flex shrink-0 gap-2">
              <button
                type="button"
                disabled={decide.isPending}
                onClick={() => answer(request.id, "approved")}
                className="bg-light-green text-meta rounded-lg px-3 py-1.5 font-semibold text-white disabled:opacity-60"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={decide.isPending}
                onClick={() => answer(request.id, "declined")}
                className="text-meta rounded-lg border border-gray-300 px-3 py-1.5 font-semibold disabled:opacity-60"
              >
                Decline
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
