"use client";
import React, { useEffect, useState } from "react";
import { Label, Input, FieldError } from "@lemonade/ui";
import { TicketDetails } from "@/interfaces/EventInterface";
import type { Control, FieldErrors, UseFormSetValue, UseFormRegister } from "react-hook-form";
import type { AssignEventTicketsInput } from "@/features/events/schema";
import { eventsApi, type TicketRecipient } from "@/features/events/api";

type Mode = "details" | "me" | "member";

const MODES: Array<{ key: Mode; label: string }> = [
  { key: "details", label: "Enter details" },
  { key: "me", label: "This one is mine" },
  { key: "member", label: "Lemonade member" },
];

const MultipleTicketCard = ({
  ticket,
  index,
  register,
  setValue,
  errors,
  me,
}: {
  ticket: TicketDetails;
  index: number;
  control: Control<AssignEventTicketsInput>;
  register: UseFormRegister<AssignEventTicketsInput>;
  setValue: UseFormSetValue<AssignEventTicketsInput>;
  errors: FieldErrors<AssignEventTicketsInput>;
  // The signed-in buyer, for the "This one is mine" button.
  me?: { fullname: string; email: string };
}) => {
  const [mode, setMode] = useState<Mode>("details");
  const [handle, setHandle] = useState("");
  const [found, setFound] = useState<TicketRecipient | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);

  // Seed this ticket's id and quantity into the form.
  useEffect(() => {
    setValue(`assigned_tickets.${index}.id`, String(ticket.id));
    setValue(`assigned_tickets.${index}.quantity`, ticket.quantity ?? 0);
  }, [setValue, index, ticket.id, ticket.quantity]);

  const field = (name: "fullname" | "email" | "recipient", value: string) =>
    setValue(`assigned_tickets.${index}.${name}`, value, { shouldValidate: true });

  const pick = (next: Mode) => {
    setMode(next);
    setLookupError(null);
    if (next === "me" && me) {
      field("fullname", me.fullname);
      field("email", me.email);
      field("recipient", "");
    } else if (next === "details") {
      field("recipient", "");
    } else if (next === "member") {
      field("fullname", "");
      field("email", "");
      field("recipient", found?.username ?? "");
    }
  };

  const lookUp = async () => {
    const term = handle.trim();
    if (!term) return;
    setLooking(true);
    setLookupError(null);
    try {
      const { user } = await eventsApi.findTicketRecipient(term);
      setFound(user);
      field("recipient", user.username ?? term);
    } catch {
      setFound(null);
      field("recipient", "");
      setLookupError("We could not find that member");
    } finally {
      setLooking(false);
    }
  };

  return (
    <div className="bg-grey-20 mt-6 gap-4 rounded-xl p-4">
      <p className="font-semi-normal tracking-custom text-black-light text-body-l font-sans">
        {ticket?.ticket_name ?? "N/A"}
      </p>
      <div role="group" aria-label="Who is this ticket for" className="mt-4 flex flex-wrap gap-2">
        {MODES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={mode === key}
            onClick={() => pick(key)}
            className={`text-body-s cursor-pointer rounded-xl px-3 py-2 font-sans ${
              mode === key
                ? "bg-gradient-green-2 font-semibold text-black"
                : "text-text-grey bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "member" ? (
        <div className="mt-4 grid gap-2">
          <Label
            htmlFor={`recipient-${index}`}
            className="text-text-grey text-label font-sans font-normal"
          >
            Username or lemon tag
          </Label>
          <div className="flex gap-2">
            <Input
              id={`recipient-${index}`}
              type="text"
              placeholder="e.g. @janedoe"
              value={handle}
              onChange={(event) => {
                setHandle(event.target.value);
                setFound(null);
                field("recipient", "");
              }}
              onBlur={lookUp}
            />
            <button
              type="button"
              onClick={lookUp}
              disabled={looking || !handle.trim()}
              className="bg-gradient-green text-body-s h-10 shrink-0 cursor-pointer rounded-xl px-4 font-semibold text-white disabled:opacity-60"
            >
              {looking ? "Finding..." : "Find"}
            </button>
          </div>
          {found && (
            <p className="text-body-s text-light-green font-semibold">
              {found.fullname ?? found.username} (@{found.username}) gets this ticket
            </p>
          )}
          <FieldError message={lookupError ?? undefined} />
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-2">
            <Label
              htmlFor={`fullname-${index}`}
              className="text-text-grey text-label font-sans font-normal"
            >
              Full name
            </Label>
            <Input
              id={`fullname-${index}`}
              type="text"
              placeholder="e.g. Jano doe"
              {...register(`assigned_tickets.${index}.fullname`)}
            />
            <FieldError message={errors.assigned_tickets?.[index]?.fullname?.message} />
          </div>
          <div className="mt-4 grid gap-2">
            <Label
              htmlFor={`email-${index}`}
              className="text-text-grey text-label font-sans font-normal"
            >
              Email address
            </Label>
            <Input
              id={`email-${index}`}
              type="email"
              placeholder="e.g. Janodoe@email.com"
              {...register(`assigned_tickets.${index}.email`)}
            />
            <FieldError message={errors.assigned_tickets?.[index]?.email?.message} />
          </div>
        </>
      )}

      <div className="bg-light_grey mt-4 flex items-center justify-between rounded-xl px-3 py-2.5">
        <div>
          <p className="font-semi-normal tracking-custom text-body-s font-sans">Ticket quantity</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-light-white flex h-6 w-6 items-center justify-center rounded-lg p-3">
            <p className="">-</p>
          </div>
          <div className="bg-mid-grey flex h-7 w-7 items-center justify-center rounded-lg p-4">
            <p className="font-semi-normal tracking-custom text-body-l font-sans">
              {ticket?.quantity}
            </p>
          </div>
          <div className="bg-light-white flex h-6 w-6 items-center justify-center rounded-lg p-3">
            <p className="">+</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultipleTicketCard;
