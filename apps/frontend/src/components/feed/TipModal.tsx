"use client";
import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@lemonade/ui";
import { useWalletSettingsQuery } from "@/features/settings/queries";
import { useTipPostMutation } from "@/features/posts/mutations";
import type { TipMethod } from "@/features/posts/api";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import { formatMinorNaira, formatNairaWhole } from "@/lib/formatNumber";
import { primaryButtonClass } from "@/lib/ui-classes";

const PRESETS = [100, 500, 1000, 5000];
const MIN_NAIRA = 100;
const MAX_NAIRA = 500000;

/** Lets a reader send the author some money, from their wallet or by card. */
export function TipModal({
  postId,
  authorName,
  open,
  onClose,
}: {
  postId: string;
  authorName: string;
  open: boolean;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const tipMutation = useTipPostMutation(postId);
  const wallet = useWalletSettingsQuery({ enabled: open });
  const [amount, setAmount] = useState<number | "">(500);
  const [method, setMethod] = useState<TipMethod>("card");

  const balance = wallet.data?.withdrawable_minor ?? 0;
  const value = amount === "" ? 0 : amount;
  const valid = value >= MIN_NAIRA && value <= MAX_NAIRA;
  const canUseWallet = balance >= value * 100 && value > 0;
  const walletBlocked = method === "wallet" && !canUseWallet;

  const toast = (message: string, type: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type }));

  const send = () => {
    tipMutation.mutate(
      {
        amount: value,
        method,
        redirect_url: `${window.location.origin}${window.location.pathname}`,
      },
      {
        onSuccess: (result) => {
          if (result.authorization_url) {
            window.location.href = result.authorization_url;
            return;
          }
          toast(`You tipped ${authorName} ${formatNairaWhole(value)}`, "success");
          onClose();
        },
        onError: (error) => toast(errorMessage(error, "We could not send the tip"), "error"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tip {authorName}</DialogTitle>
          <DialogDescription>
            Say thanks with a cash tip. Lemonade keeps 10% and {authorName} gets the rest.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(preset)}
              aria-pressed={amount === preset}
              className={`text-body-s rounded-full border px-4 py-2 font-semibold ${
                amount === preset
                  ? "border-light-green bg-light-green-10 text-light-green"
                  : "border-step-color"
              }`}
            >
              {formatNairaWhole(preset)}
            </button>
          ))}
        </div>

        <label className="text-body-s flex flex-col gap-1 font-semibold">
          Amount in naira
          <input
            type="number"
            inputMode="numeric"
            min={MIN_NAIRA}
            max={MAX_NAIRA}
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value === "" ? "" : Number(event.target.value))
            }
            className="bg-light_grey h-12 rounded-xl border-0 px-3 font-normal"
          />
        </label>
        {!valid && amount !== "" && (
          <p className="text-meta text-red-600">
            Tips run from {formatNairaWhole(MIN_NAIRA)} to {formatNairaWhole(MAX_NAIRA)}.
          </p>
        )}

        <fieldset className="flex flex-col gap-2">
          <legend className="text-body-s mb-1 font-semibold">How do you want to pay?</legend>
          <label className="text-body-s border-step-color flex items-start gap-2 rounded-xl border p-3">
            <input
              type="radio"
              name="tip-method"
              checked={method === "wallet"}
              onChange={() => setMethod("wallet")}
              className="mt-1"
            />
            <span>
              Pay from my wallet
              <span className="text-meta text-text-grey block">
                {wallet.isLoading
                  ? "Checking your balance..."
                  : `You can spend ${formatMinorNaira(balance)}`}
              </span>
            </span>
          </label>
          <label className="text-body-s border-step-color flex items-start gap-2 rounded-xl border p-3">
            <input
              type="radio"
              name="tip-method"
              checked={method === "card"}
              onChange={() => setMethod("card")}
              className="mt-1"
            />
            <span>
              Pay with card
              <span className="text-meta text-text-grey block">
                You will go to Paystack to pay.
              </span>
            </span>
          </label>
        </fieldset>

        {walletBlocked && value > 0 && (
          <p className="text-meta text-red-600">Your wallet does not have enough. Pay by card.</p>
        )}

        <button
          type="button"
          onClick={send}
          disabled={!valid || walletBlocked || tipMutation.isPending}
          className={`${primaryButtonClass} disabled:opacity-60`}
        >
          {tipMutation.isPending ? "Sending..." : `Send ${valid ? formatNairaWhole(value) : "tip"}`}
        </button>
      </DialogContent>
    </Dialog>
  );
}
