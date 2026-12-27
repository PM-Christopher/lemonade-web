"use client";
import React, { useState } from "react";
import { selectClass } from "@/lib/ui-classes";

const OTHER = "__other__";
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
        className={selectClass}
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
          className={selectClass}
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
