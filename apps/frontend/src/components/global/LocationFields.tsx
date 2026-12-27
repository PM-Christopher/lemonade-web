"use client";
import React from "react";
import { useLocationsQuery } from "@/features/shared";
import { selectClass } from "@/lib/ui-classes";

/** State and local government dropdowns, for places in Nigeria. */
export function LocationFields({
  idPrefix,
  state,
  lga,
  onChange,
}: {
  idPrefix: string;
  state: string;
  lga: string;
  onChange: (next: { state: string; lga: string }) => void;
}) {
  const states = useLocationsQuery().data?.states ?? [];
  const lgas = states.find((item) => item.name === state)?.lgas ?? [];
  // A state typed before the list existed stays selectable.
  const isUnlisted = state !== "" && !states.some((item) => item.name === state);

  return (
    <div className="grid gap-3">
      <label className="font-label grid gap-2" htmlFor={`${idPrefix}-state`}>
        State
        <select
          id={`${idPrefix}-state`}
          className={selectClass}
          value={state}
          onChange={(event) => onChange({ state: event.target.value, lga: "" })}
        >
          <option value="">Select state</option>
          {isUnlisted && <option value={state}>{state}</option>}
          {states.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="font-label grid gap-2" htmlFor={`${idPrefix}-lga`}>
        Local government
        <select
          id={`${idPrefix}-lga`}
          className={selectClass}
          value={lga}
          disabled={lgas.length === 0}
          onChange={(event) => onChange({ state, lga: event.target.value })}
        >
          <option value="">Select local government</option>
          {lgas.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
