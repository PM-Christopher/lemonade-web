"use client";
import React, { useMemo, useState } from "react";
import { MultiSelect } from "@/components/ui/multi-select";

const MAX_LENGTH = 40;

/** Pick from the listed categories, or type one of your own. */
export function CategoryPicker({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [custom, setCustom] = useState<string[]>([]);

  // A category saved earlier that is not on the list still shows as chosen.
  const all = useMemo(() => {
    const known = new Set(options.map((option) => option.value.toLowerCase()));
    const extra = [...new Set([...custom, ...value])].filter(
      (name) => !known.has(name.toLowerCase()),
    );
    return [...options, ...extra.map((name) => ({ label: name, value: name }))];
  }, [options, custom, value]);

  const add = () => {
    const name = draft.trim().slice(0, MAX_LENGTH);
    if (!name) return;
    const existing = all.find((option) => option.value.toLowerCase() === name.toLowerCase());
    const chosen = existing?.value ?? name;
    if (!existing) setCustom((current) => [...current, chosen]);
    if (!value.includes(chosen)) onChange([...value, chosen]);
    setDraft("");
  };

  return (
    <div className="grid gap-2">
      <MultiSelect
        // Remount when the list grows, so the new category shows as chosen.
        key={all.length}
        options={all}
        onValueChange={onChange}
        defaultValue={value}
        placeholder="Select Category"
        className="form-font bg-light_grey h-12 rounded-xl border-0 shadow-none"
      />
      <div className="flex gap-2">
        <input
          type="text"
          aria-label="Add your own category"
          placeholder="Not listed? Add your own"
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          className="bg-light_grey text-body-s h-10 min-w-0 flex-1 rounded-xl border-0 px-3"
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          className="border-light-grey-50 text-body-s h-10 shrink-0 cursor-pointer rounded-xl border px-4 font-semibold disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  );
}
