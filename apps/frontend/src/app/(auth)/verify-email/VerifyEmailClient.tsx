"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@lemonade/ui";
import Image from "next/image";
import OtpInput from "react-otp-input";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpSchema, type OtpCodeInput } from "@lemonade/validation";
import { useCookies } from "react-cookie";
import { SubmitButton } from "@/components/global/SubmitButton";
import {
  useLogoutMutation,
  useResendOtpMutation,
  useVerifyAccountOtpMutation,
} from "@/features/authentication/mutations";
import { resetAuth, updateUser } from "@/features/authentication/authSlice";
import { ChangeEmailForm } from "@/components/auth/ChangeEmailForm";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import AuthLayout from "@/components/layouts/AuthLayout";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { ApiError } from "@lemonade/api-client";
import { setIsRouting } from "@/redux/tempSlice";
import { routes } from "@/lib/routes";
import { images } from "@/lib/images";
import { ONBOARDING_TOKEN_COOKIE } from "@/lib/cookie-names";
import { useNavigation } from "@/hooks/useNavigation";

function isVerificationSessionExpired(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 401 && error.errorCode === "unauthorized";
}

export default function VerifyPage() {
  const { push } = useNavigation();
  const dispatch = useAppDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [, , removeCookie] = useCookies([ONBOARDING_TOKEN_COOKIE]);
  const logoutMutation = useLogoutMutation();
  const resendOtpMutation = useResendOtpMutation();
  const verifyAccountOtpMutation = useVerifyAccountOtpMutation();
  const isVerifying = verifyAccountOtpMutation.isPending;
  const COUNTDOWN_DURATION = Number(process.env.NEXT_PUBLIC_COUNTDOWN_DURATION) || 60;
  const STORAGE_KEY = process.env.NEXT_PUBLIC_COUNTDOWN_STORAGE_KEY || "otp_timer_start";

  const [seconds, setSeconds] = useState<number>(COUNTDOWN_DURATION);
  const [canResend, setCanResend] = useState<boolean>(false);

  // Drop the onboarding bearer and send them to login for a fresh session.
  const endVerificationSession = (message: string) => {
    removeCookie(ONBOARDING_TOKEN_COOKIE, { path: "/" });
    localStorage.removeItem(STORAGE_KEY);
    dispatch(resetAuth());
    dispatch(
      updateToastifyReducer({
        show: true,
        message,
        type: "error",
      }),
    );
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        push(routes.LOGIN);
      },
    });
  };

  useEffect(() => {
    const frame = window.setTimeout(() => {
      const savedStartTime = localStorage.getItem(STORAGE_KEY);

      if (savedStartTime) {
        const elapsed = Math.floor((Date.now() - parseInt(savedStartTime, 10)) / 1000);
        const remaining = COUNTDOWN_DURATION - elapsed;

        if (remaining > 0) {
          setSeconds(remaining);
          setCanResend(false);
        } else {
          setSeconds(0);
          setCanResend(true);
          localStorage.removeItem(STORAGE_KEY);
        }
      } else {
        localStorage.setItem(STORAGE_KEY, Date.now().toString());
        setSeconds(COUNTDOWN_DURATION);
        setCanResend(false);
      }
    }, 0);
    return () => window.clearTimeout(frame);
  }, [COUNTDOWN_DURATION, STORAGE_KEY]);

  useEffect(() => {
    if (seconds > 0) {
      const timer = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanResend(true);
            localStorage.removeItem(STORAGE_KEY);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [seconds, STORAGE_KEY]);

  const {
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OtpCodeInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: "" },
  });
  const code = useWatch({ control, name: "code" });

  const handleResend = () => {
    setValue("code", "");
    resendOtpMutation.mutate(undefined, {
      onSuccess: () => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: apiMessage(`A new code has been sent to ${user?.email}. Please try again`),
            type: "success",
          }),
        );
        const newStartTime = Date.now();
        localStorage.setItem(STORAGE_KEY, newStartTime.toString());
        setSeconds(COUNTDOWN_DURATION);
        setCanResend(false);
      },
      onError: (error: unknown) => {
        if (isVerificationSessionExpired(error)) {
          endVerificationSession(error.message);
          return;
        }
        setCanResend(true);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: error instanceof ApiError ? error.message : "Could not resend code",
            type: "error",
          }),
        );
      },
    });
  };

  const onSubmit = async (values: OtpCodeInput) => {
    try {
      await verifyAccountOtpMutation.mutateAsync(values);
      dispatch(
        updateToastifyReducer({
          show: true,
          message: apiMessage("Email verified"),
          type: "success",
        }),
      );
      dispatch(setIsRouting(true));
      push(routes.PROFILE_SETUP);
    } catch (error) {
      if (isVerificationSessionExpired(error)) {
        endVerificationSession(error.message);
        return;
      }
      setCanResend(true);
      setError("code", { message: "Invalid code" });
      dispatch(
        updateToastifyReducer({
          show: true,
          message: error instanceof ApiError ? error.message : "Invalid code",
          type: "error",
        }),
      );
    }
  };

  const invalidCode = Boolean(errors.code);

  // A new address gets a new code, so the countdown starts over.
  const onEmailChanged = (email: string) => {
    dispatch(updateUser({ email }));
    setValue("code", "");
    clearErrors("code");
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setSeconds(COUNTDOWN_DURATION);
    setCanResend(false);
  };

  return (
    <AuthLayout>
      <div className="mx-auto flex w-full items-start justify-center gap-10">
        <div className="tablet:flex hidden w-100 shrink-0 flex-col">
          <p className="font-ruso text-display-s font-bold">Verify email address</p>
          <p className="text-body-xl text-text-grey mt-2 max-w-[26rem] font-sans font-normal">
            Enter the 4-digit code sent{" "}
            <span className="text-primary-black font-semibold">{user?.email}</span> to verify your
            account
          </p>
          <Image
            src={images.VERIFICATION}
            alt=""
            width={320}
            height={258}
            className="mt-4 h-auto w-full object-contain"
          />
        </div>
        <div className="flex w-full max-w-110 shrink-0 flex-col">
          <div className="tablet:hidden mb-4 text-center">
            <p className="font-ruso text-title-xl font-bold">Verify email address</p>
            <p className="text-body-l text-text-grey mt-2 font-sans font-normal">
              Enter the 4-digit code sent{" "}
              <span className="text-primary-black font-semibold">{user?.email}</span> to verify your
              account
            </p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <Card className="tablet:p-6 w-full rounded-2xl border-none p-5 shadow-none">
              <CardContent className="grid gap-6 p-0">
                <div className="flex flex-col items-center">
                  <OtpInput
                    value={code}
                    onChange={(value) => {
                      setValue("code", value);
                      if (errors.code) clearErrors("code");
                    }}
                    numInputs={4}
                    renderSeparator={<span className="w-3" />}
                    renderInput={(props) => (
                      <input
                        {...props}
                        style={{
                          width: "56px",
                          height: "56px",
                          borderRadius: "12px",
                          border: invalidCode ? "1px solid #E24B4B" : "1px solid transparent",
                          backgroundColor: invalidCode ? "#fff" : "#F3F4F6",
                          color: invalidCode ? "#E24B4B" : "#111827",
                          textAlign: "center",
                          fontSize: "20px",
                          fontWeight: 500,
                          outline: "none",
                        }}
                      />
                    )}
                    containerStyle={{
                      display: "flex",
                      justifyContent: "center",
                    }}
                  />
                  {invalidCode ? (
                    <p className="text-meta mt-3 flex items-center gap-1 text-[#E24B4B]">
                      <span
                        aria-hidden
                        className="text-meta inline-block h-3.5 w-3.5 rounded-full border border-[#E24B4B] text-center leading-3"
                      >
                        !
                      </span>
                      Invalid code
                    </p>
                  ) : null}
                </div>
                <div className="flex justify-center">
                  {canResend ? (
                    <button
                      type="button"
                      className="text-light-green text-body-s cursor-pointer font-sans font-semibold"
                      onClick={handleResend}
                    >
                      Resend code
                    </button>
                  ) : (
                    <p className="text-light-green text-body-s font-sans font-semibold">
                      Resend code in {seconds} secs
                    </p>
                  )}
                </div>
                <SubmitButton
                  loading={isSubmitting || isVerifying}
                  title="Verify"
                  isValid={code.length === 4 && !invalidCode && !isVerifying}
                  classes="w-full h-12 rounded-xl"
                />
              </CardContent>
            </Card>
          </form>
          <ChangeEmailForm onChanged={onEmailChanged} />
        </div>
      </div>
    </AuthLayout>
  );
}
