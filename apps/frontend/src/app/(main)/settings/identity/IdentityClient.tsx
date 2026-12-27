"use client";
import React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FieldError, Input, Label } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { BackHeader } from "@/components/global/BackHeader";
import { useQueryClient } from "@tanstack/react-query";
import { settingsKeys } from "@/features/settings/queries";
import { useIdentityQuery, useSubmitIdentityMutation } from "@/features/identity/queries";
import { fieldClass, labelClass } from "@/lib/ui-classes";
import { identitySchema, type IdentityInput } from "@/features/identity/schema";
import { errorMessage } from "@/lib/api-error";
import { applyServerErrors } from "@/lib/form-errors";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { routes } from "@/lib/routes";

const FIELDS = [
  "type",
  "bvn",
  "nin",
  "business_name",
  "registration_number",
  "contact_name",
] as const;

// Records BVN and NIN (and business details) so all ticket money can be withdrawn.
export default function IdentityClient() {
  const dispatch = useAppDispatch();
  const { isLoggedIn } = useAppSelector((state) => state.auth);
  const { data, isLoading, isError } = useIdentityQuery({ enabled: isLoggedIn });
  const submit = useSubmitIdentityMutation();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    setError,
    reset,
    formState: { errors },
  } = useForm<IdentityInput>({
    resolver: zodResolver(identitySchema),
    defaultValues: { type: "individual", bvn: "", nin: "" },
  });
  const business = useWatch({ control, name: "type" }) === "business";
  const record = data?.verification;
  const canSend = data !== undefined && (!record || record.status === "rejected");

  const onSubmit = (values: IdentityInput) => {
    submit.mutate(values, {
      // The numbers are not kept in the page once sent.
      onSuccess: () => {
        reset();
        queryClient.invalidateQueries({ queryKey: settingsKeys.wallet() });
      },
      onError: (error) => {
        if (applyServerErrors(error, setError, [...FIELDS])) return;
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "Couldn't send your details."),
            type: "error",
          }),
        );
      },
    });
  };

  const field = (name: (typeof FIELDS)[number], label: string, numeric = false) => (
    <div className="flex flex-col gap-1">
      <Label htmlFor={name} className={labelClass}>
        {label}
      </Label>
      <Input
        id={name}
        autoComplete="off"
        className={fieldClass}
        inputMode={numeric ? "numeric" : "text"}
        maxLength={numeric ? 11 : 150}
        {...register(name, {
          // BVN and NIN take digits only.
          onChange: numeric
            ? (event) => {
                event.target.value = event.target.value.replace(/\D/g, "").slice(0, 11);
              }
            : undefined,
        })}
      />
      <FieldError message={errors[name]?.message} />
    </div>
  );

  return (
    <MainLayout>
      <section className="bg-light_grey min-h-screen pb-10">
        <BackHeader title="Verify your identity" href={routes.SETTINGS} />
        <div className="laptop:w-145 mx-auto mt-4 flex w-full flex-col gap-4 px-4">
          {isLoading && <p className="text-text-grey text-body-s">Loading...</p>}
          {isError && (
            <p className="text-body-s text-red-600">Couldn&apos;t load your identity status.</p>
          )}
          {data && record?.status !== "approved" && (
            <p className="bg-light-tint text-body-s rounded-xl p-4">
              Until your identity is approved you can withdraw {data.unverified_payout_percent}% of
              your ticket earnings before an event. The rest is released after the event. Send your
              details and, once an admin approves them, you can withdraw all of it straight away.
            </p>
          )}
          {record?.status === "pending" && (
            <p className="text-body-s rounded-xl bg-white p-4" role="status">
              We are checking your details (BVN ending {record.bvn_last4}, NIN ending{" "}
              {record.nin_last4}).
            </p>
          )}
          {record?.status === "approved" && (
            <p className="text-body-s rounded-xl bg-white p-4" role="status">
              Your identity is approved. You can withdraw all your ticket earnings.
            </p>
          )}
          {record?.status === "rejected" && (
            <p className="text-body-s rounded-xl bg-white p-4 text-red-600" role="alert">
              Not approved: {record.rejection_reason}. Please send your details again.
            </p>
          )}
          {canSend && (
            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4 rounded-xl bg-white p-4"
            >
              <fieldset className="flex gap-4">
                <legend className="text-body-s mb-2 font-semibold">I am</legend>
                <label className="text-body-s flex items-center gap-2">
                  <input type="radio" value="individual" {...register("type")} /> An individual
                </label>
                <label className="text-body-s flex items-center gap-2">
                  <input type="radio" value="business" {...register("type")} /> A registered
                  business
                </label>
              </fieldset>
              {business && (
                <>
                  {field("business_name", "Business name")}
                  {field("registration_number", "Business registration number")}
                  {field("contact_name", "Contact person's full name")}
                </>
              )}
              {field("bvn", business ? "Contact person's BVN" : "BVN", true)}
              {field("nin", business ? "Contact person's NIN" : "NIN", true)}
              <p className="text-meta text-text-grey">
                Your numbers are stored encrypted and only used to confirm who you are.
              </p>
              <Button
                variant="brand"
                type="submit"
                loading={submit.isPending}
                className="h-12 rounded-xl"
              >
                Save my details
              </Button>
            </form>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
