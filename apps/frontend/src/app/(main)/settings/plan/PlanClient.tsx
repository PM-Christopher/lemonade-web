"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BackHeader } from "@/components/global/BackHeader";
import PricingCard, { type PricingPlan } from "@/components/settings/PricingCard";
import { useSelector } from "react-redux";
import {
  authKeys,
  useSubscriptionPlansQuery,
  useSubscriptionQuery,
} from "@/features/authentication/queries";
import { useQueryClient } from "@tanstack/react-query";
import { toSubscriptionState } from "@/features/authentication/api";
import MainLayout from "@/components/layouts/MainLayout";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useTransactionPolling } from "@/hooks/useTransactionPolling";
import type { VerifyTransactionResponse } from "@/features/transaction/api";
import { SubscriptionsSkeleton } from "@/components/Skeletons";
import { useAppDispatch } from "@/redux/hook";
import { changeSubscription } from "@/features/authentication/authSlice";
import { useSubscriptionPlanMutation } from "@/features/authentication/mutations";
import { RootState } from "@/redux/store";
import type { Subscription } from "@/components/settings/Modal/VerifiedSubscriptionModal";

interface SubscriptionTransactionMeta {
  history?: unknown;
  subscription?: Subscription;
}

type VerifyTransactionResult = VerifyTransactionResponse<SubscriptionTransactionMeta | undefined>;

// Off the initial bundle — both are only needed once a plan-change is
// triggered or a payment completes (docs/ARCHITECTURE.md Phase 6,
// "lazy-load heavy leaf UI").
const UpgradePlanModal = dynamic(() => import("@/components/settings/Modal/UpgradePlanModal"), {
  ssr: false,
});
const VerifiedSubscriptionModal = dynamic(
  () => import("@/components/settings/Modal/VerifiedSubscriptionModal"),
  { ssr: false },
);

const PlanClient = () => {
  const { subscription, isLoggedIn } = useSelector((state: RootState) => state.auth);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const subscriptionPlanMutation = useSubscriptionPlanMutation();
  const pricing = subscriptionPlanMutation.data;
  const searchParams = useSearchParams();
  const trxref = searchParams.get("trxref");
  const { data, isLoading: loading } = useSubscriptionPlansQuery();
  // Redux only has the plan from login time, so load the current one here.
  const { data: currentPlan } = useSubscriptionQuery({ enabled: isLoggedIn });
  useEffect(() => {
    if (currentPlan) dispatch(changeSubscription(toSubscriptionState(currentPlan)));
  }, [currentPlan, dispatch]);
  const [isOpen, setIsOpen] = useState(false);
  const [subId, setSubId] = useState<number | null>(null);
  const [subMode, setSubMode] = useState<string>("");
  const [openMem, setOpenMem] = useState<boolean>(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const toggleModal = () => {
    setIsOpen((prev) => !prev);
    if (isOpen) setPaymentSuccess(false);
  };

  const toggleSubId = (sub_id: number) => {
    setSubId(sub_id);
  };

  const toggleSubMode = (mode: string) => {
    setSubMode(mode);
  };

  const toggleVerMembership = useCallback(() => {
    setOpenMem((prev) => !prev);
  }, []);

  const pollingConfig = useMemo(() => {
    if (!trxref) return null;
    return {
      transactionId: trxref,
      isSuccess: (data: VerifyTransactionResult) => data.status === "successful",
      onSuccess: (data: VerifyTransactionResult) => {
        dispatch(changeSubscription(data.data?.history));
        // Refresh the membership tag and billing history after a paid plan.
        queryClient.invalidateQueries({ queryKey: authKeys.subscription() });
        queryClient.invalidateQueries({ queryKey: authKeys.billingHistory() });
        setPaymentSuccess(true);
        toggleVerMembership();
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      },
      pollingInterval: 4000,
    };
  }, [trxref, dispatch, queryClient, toggleVerMembership]);

  const { data: verData, loading: verifying } = useTransactionPolling<
    SubscriptionTransactionMeta | undefined
  >(pollingConfig);

  return (
    <MainLayout>
      <section className="bg-light_grey pb-10">
        <BackHeader title="Pricing" />

        <section className="laptop:px-0 mt-12 flex flex-col items-center px-4">
          <div className="laptop:flex-row laptop:flex-wrap laptop:items-start flex w-full max-w-7xl flex-col items-center justify-center gap-8">
            {loading ? (
              <SubscriptionsSkeleton count={2} dataList={7} />
            ) : (
              (data?.subscriptions as PricingPlan[] | undefined)?.map((sub, index) => (
                <PricingCard
                  key={index}
                  toggle={toggleModal}
                  subscription={sub}
                  active={subscription?.title === sub?.title}
                  setSubId={toggleSubId}
                  toggleSubMode={toggleSubMode}
                  fetchPlan={(id) => subscriptionPlanMutation.mutate(id)}
                />
              ))
            )}
          </div>
        </section>
      </section>
      {pricing && pricing.subscription.has_charge && (
        <UpgradePlanModal
          isOpen={isOpen}
          toggle={toggleModal}
          sub_id={subId}
          subMode={subMode}
          pricing={pricing.subscription.pricing}
        />
      )}
      {!verifying && paymentSuccess && (
        <VerifiedSubscriptionModal
          isOpen={openMem}
          toggle={toggleVerMembership}
          data={verData?.data}
        />
      )}
    </MainLayout>
  );
};

export default PlanClient;
