"use client";
import React, { useState } from "react";

const OTHER = "__other__";
const FIELD_CLASS = "form-font bg-light_grey h-12 w-full min-w-0 rounded-xl border-0 px-2";

/** A category picker that also takes one that is not on the list. */
export function CategoryField({
  id,
  options,
  value,
  onChange,
}: {
  id: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [pickedOther, setPickedOther] = useState(false);
  const match = options.find((option) => option.toLowerCase() === value.toLowerCase());
  const isCustom = pickedOther || (value !== "" && !match);

  return (
    <div className="grid gap-2">
      <select
        id={id}
        aria-label="Category"
        className={FIELD_CLASS}
        value={isCustom ? OTHER : (match ?? "")}
        onChange={(event) => {
          const next = event.target.value;
          setPickedOther(next === OTHER);
          onChange(next === OTHER ? "" : next);
        }}
      >
        <option value="">Select category</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
        <option value={OTHER}>Other (type your own)</option>
      </select>
      {isCustom && (
        <input
          aria-label="Your category"
          placeholder="Type your category"
          maxLength={50}
          className={FIELD_CLASS}
          value={value}
          onChange={(event) => {
            setPickedOther(true);
            onChange(event.target.value);
          }}
        />
      )}
    </div>
  );
}
