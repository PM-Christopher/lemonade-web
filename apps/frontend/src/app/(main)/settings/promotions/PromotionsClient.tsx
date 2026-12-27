"use client";
import { ReachEstimate } from "@/components/campaigns/ReachEstimate";
import React, { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import { fieldClass, labelClass, selectClass } from "@/lib/ui-classes";
import { Button, FieldError, Input, Label, MoneyInput, StatusBadge } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { BackHeader } from "@/components/global/BackHeader";
import {
  campaignKeys,
  useCampaignsQuery,
  useCreateCampaignMutation,
  usePromotablePostsQuery,
  useStopCampaignMutation,
} from "@/features/campaigns/queries";
import type { CampaignTarget } from "@/features/campaigns/api";
import { settingsKeys } from "@/features/settings/queries";
import { useOrganizerEventsQuery } from "@/features/events/queries";
import { useTribesQuery } from "@/features/tribes/queries";
import { useListingsQuery } from "@/features/business/queries";
import { useVerifyTransactionMutation } from "@/features/transaction/mutations";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@/hooks/useNavigation";
import { errorMessage } from "@/lib/api-error";
import { formatNumberWithCommas } from "@/lib/formatNumber";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { appUrl } from "@/lib/app-url";
import { routes } from "@/lib/routes";

const TYPES: Array<{ value: CampaignTarget; label: string }> = [
  { value: "event", label: "Event" },
  { value: "tribe", label: "Tribe" },
  { value: "business", label: "Business" },
  { value: "post", label: "Post" },
];

const naira = (value: number | string) => `₦${formatNumberWithCommas(Number(value) || 0)}`;

// The user's own items of one kind, for the picker.
function useOwnItems(type: CampaignTarget, enabled: boolean) {
  const posts = usePromotablePostsQuery({ enabled: enabled && type === "post" });
  const events = useOrganizerEventsQuery({ enabled: enabled && type === "event" });
  const tribes = useTribesQuery("mine", { enabled: enabled && type === "tribe" });
  const listings = useListingsQuery({ enabled: enabled && type === "business" });

  if (type === "event") {
    return (events.data?.upcoming ?? []).map((e) => ({ id: String(e.id), label: e.event_name }));
  }
  if (type === "tribe") {
    return (tribes.data?.tribes ?? []).map((t) => ({ id: String(t.id), label: t.tribe_name }));
  }
  if (type === "business") {
    return (listings.data?.listings ?? []).map((b) => ({ id: String(b.id), label: b.name }));
  }
  if (type === "post") {
    return (posts.data?.posts ?? []).map((post) => ({ id: post.id, label: post.title }));
  }
  return [];
}

type PromotionsClientProps = {
  paymentReference?: string;
  // Set when the user tapped "Promote" on one of their posts.
  postId?: string;
  // Set when the user tapped "Promote" on one of their events.
  eventId?: string;
};

export default function PromotionsClient({
  paymentReference,
  postId,
  eventId,
}: PromotionsClientProps) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { replace } = useNavigation();
  const { isLoggedIn } = useAppSelector((state) => state.auth);
  const { data } = useCampaignsQuery({ enabled: isLoggedIn });
  const create = useCreateCampaignMutation();
  const stop = useStopCampaignMutation();
  const verify = useVerifyTransactionMutation();
  const [type, setType] = useState<CampaignTarget>(postId ? "post" : "event");
  const [targetId, setTargetId] = useState(postId ?? eventId ?? "");
  const [budget, setBudget] = useState("");
  const [days, setDays] = useState("1");
  const [error, setError] = useState<string | undefined>(undefined);
  const [confirming, setConfirming] = useState<string | null>(null);
  const owned = useOwnItems(type, isLoggedIn);
  // A post picked with "Promote" stays in the list even if it is older than the recent ones.
  const items =
    type === "post" && postId && !owned.some((item) => item.id === postId)
      ? [{ id: postId, label: "The post you picked" }, ...owned]
      : owned;

  const minimum = (data?.min_daily_budget_minor ?? 200_000) / 100;
  const maxDays = data?.max_days ?? 30;
  const valid =
    targetId !== "" &&
    Number(budget) >= minimum &&
    Number.isInteger(Number(days)) &&
    Number(days) >= 1 &&
    Number(days) <= maxDays;

  const toast = (message: string, kind: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type: kind }));

  // Confirms the payment once after Paystack sends the user back.
  const checked = useRef(false);
  const verifyPayment = verify.mutate;
  useEffect(() => {
    if (!paymentReference || !isLoggedIn || checked.current) return;
    checked.current = true;
    verifyPayment(
      { trx_ref: paymentReference },
      {
        onSettled: () => {
          queryClient.invalidateQueries({ queryKey: campaignKeys.all() });
          replace(routes.SETTINGS_PROMOTIONS);
        },
      },
    );
  }, [paymentReference, isLoggedIn, verifyPayment, queryClient, replace]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    setError(undefined);
    create.mutate(
      {
        target_type: type,
        target_id: targetId,
        daily_budget: Number(budget),
        days: Number(days),
        redirect_url: appUrl(routes.SETTINGS_PROMOTIONS),
      },
      {
        onSuccess: (result) => {
          window.location.href = result.authorization_url;
        },
        onError: (failure) => setError(errorMessage(failure, "Couldn't start the payment.")),
      },
    );
  };

  const stopCampaign = (id: string) => {
    stop.mutate(id, {
      onSuccess: () => {
        toast("Promotion stopped.", "success");
        queryClient.invalidateQueries({ queryKey: settingsKeys.wallet() });
      },
      onError: (failure) => toast(errorMessage(failure, "Couldn't stop it."), "error"),
      onSettled: () => setConfirming(null),
    });
  };

  return (
    <MainLayout>
      <section className="bg-light_grey min-h-screen pb-10">
        <BackHeader title="Promotions" href={routes.SETTINGS} />
        <div className="laptop:w-145 mx-auto mt-4 flex w-full flex-col gap-4 px-4">
          <form onSubmit={submit} className="flex flex-col gap-4 rounded-xl bg-white p-4">
            <p className="text-body-s text-text-grey">
              Set what you want to spend. A bigger daily budget is shown more often.
            </p>
            <div className="flex flex-col gap-1">
              <Label htmlFor="type" className={labelClass}>
                What to promote
              </Label>
              <select
                id="type"
                className={selectClass}
                value={type}
                onChange={(e) => {
                  setType(e.target.value as CampaignTarget);
                  setTargetId(e.target.value === "post" ? (postId ?? "") : "");
                }}
              >
                {TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="target" className={labelClass}>
                Which one
              </Label>
              <select
                id="target"
                className={selectClass}
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
              >
                <option value="">Choose...</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-1 flex-col gap-1">
                <Label htmlFor="budget" className={labelClass}>
                  Daily budget (at least {naira(minimum)})
                </Label>
                <MoneyInput
                  id="budget"
                  inputMode="numeric"
                  allowDecimals={false}
                  className={fieldClass}
                  value={budget}
                  onValueChange={setBudget}
                />
              </div>
              <div className="flex w-28 flex-col gap-1">
                <Label htmlFor="days" className={labelClass}>
                  Days (1-{maxDays})
                </Label>
                <Input
                  id="days"
                  className={fieldClass}
                  inputMode="numeric"
                  value={days}
                  onChange={(e) => setDays(e.target.value.replace(/[^\d]/g, ""))}
                />
              </div>
            </div>
            {valid && (
              <p className="text-body-s font-semibold">
                Total: {naira(Number(budget) * Number(days))}
              </p>
            )}
            {valid && <ReachEstimate amount={Number(budget) * Number(days)} days={Number(days)} />}
            <p className="text-meta text-text-grey">
              If you stop early, days that have not started go back to your wallet.
            </p>
            <FieldError message={error} />
            <Button
              variant="brand"
              type="submit"
              disabled={!valid}
              loading={create.isPending}
              className="h-12 rounded-xl"
            >
              Pay and start
            </Button>
          </form>

          {(data?.campaigns ?? []).map((campaign) => (
            <div key={campaign.id} className="flex flex-col gap-1 rounded-xl bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-body-s font-semibold">
                  {campaign.title ?? "No longer available"}
                </p>
                <StatusBadge status={campaign.status} />
              </div>
              <p className="text-meta text-text-grey">
                {naira(campaign.daily_budget)} a day for {campaign.days} day(s)
                {campaign.status === "active" && campaign.ends_at
                  ? ` · ends ${dayjs(campaign.ends_at).format("D MMM, h:mm A")}`
                  : ""}
                {Number(campaign.refunded) > 0 ? ` · ${naira(campaign.refunded)} refunded` : ""}
              </p>
              {campaign.status === "active" &&
                (confirming === campaign.id ? (
                  <div className="flex items-center gap-3">
                    <p className="text-meta">
                      {naira(campaign.refundable)} will go back to your wallet.
                    </p>
                    <Button
                      variant="link"
                      className="text-meta h-auto p-0 text-red-600"
                      loading={stop.isPending}
                      onClick={() => stopCampaign(campaign.id)}
                    >
                      Confirm stop
                    </Button>
                    <Button
                      variant="link"
                      className="text-meta h-auto p-0"
                      onClick={() => setConfirming(null)}
                    >
                      Keep running
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="link"
                    className="text-meta h-auto w-fit p-0"
                    onClick={() => setConfirming(campaign.id)}
                  >
                    Stop
                  </Button>
                ))}
            </div>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
