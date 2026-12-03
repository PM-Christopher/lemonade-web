"use client";
import React from "react";
import { useLocationsQuery } from "@/features/shared";

export interface Place {
  state?: string;
  lga?: string;
  area?: string;
}

/** One dropdown of popular areas and states, then local governments once a state is picked. */
export function PlaceFilter({
  value,
  onChange,
  className,
}: {
  value: Place;
  onChange: (next: Place) => void;
  className: string;
}) {
  const data = useLocationsQuery().data;
  const lgas = data?.states.find((item) => item.name === value.state)?.lgas ?? [];
  const selected = value.area ? `area:${value.area}` : (value.state ?? "");

  const pick = (next: string) => {
    if (next.startsWith("area:")) onChange({ area: next.slice(5) });
    else onChange(next ? { state: next } : {});
  };

  return (
    <div className="flex gap-2">
      <select
        aria-label="Filter by location"
        className={className}
        value={selected}
        onChange={(event) => pick(event.target.value)}
      >
        <option value="">Anywhere</option>
        <optgroup label="Popular areas">
          {data?.areas.map((area) => (
            <option key={area} value={`area:${area}`}>
              {area}
            </option>
          ))}
        </optgroup>
        <optgroup label="States">
          {data?.states.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </optgroup>
      </select>
      {lgas.length > 0 && (
        <select
          aria-label="Filter by local government"
          className={className}
          value={value.lga ?? ""}
          onChange={(event) =>
            onChange({ state: value.state, ...(event.target.value && { lga: event.target.value }) })
          }
        >
          <option value="">Whole state</option>
          {lgas.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
