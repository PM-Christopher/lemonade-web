"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocationsQuery } from "@/features/shared";
import { loadPlaces, matchPlace, type PickedPlace, type PlacesLibrary } from "@/lib/places";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

/**
 * An address box that suggests real places as you type and fills in the state and LGA.
 * Without a Google Maps key it is a plain text box.
 */
export function AddressAutocomplete({
  id,
  value,
  onChange,
  onPick,
  placeholder = "Enter location...",
  className,
}: {
  id: string;
  value: string;
  onChange: (text: string) => void;
  onPick: (place: PickedPlace) => void;
  placeholder?: string;
  className?: string;
}) {
  const locations = useLocationsQuery().data;
  const states = useMemo(() => locations?.states ?? [], [locations]);
  const [places, setPlaces] = useState<PlacesLibrary | null>(null);
  const [options, setOptions] = useState<Array<{ label: string; pick: () => Promise<void> }>>([]);
  const [open, setOpen] = useState(false);
  const token = useRef<unknown>(null);

  useEffect(() => {
    if (!API_KEY) return;
    loadPlaces(API_KEY)
      .then(setPlaces)
      .catch(() => setPlaces(null));
  }, []);

  // Suggestions follow the text once typing pauses.
  useEffect(() => {
    if (!places || value.trim().length < 3 || !open) return;

    const timer = setTimeout(async () => {
      token.current ??= new places.AutocompleteSessionToken();
      try {
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: value,
          includedRegionCodes: ["ng"],
          sessionToken: token.current,
        });
        setOptions(
          suggestions.slice(0, 5).map(({ placePrediction }) => ({
            label: placePrediction.text.toString(),
            pick: async () => {
              const place = placePrediction.toPlace();
              await place.fetchFields({ fields: ["formattedAddress", "addressComponents"] });
              token.current = null;
              onPick(
                matchPlace(
                  place.formattedAddress ?? placePrediction.text.toString(),
                  place.addressComponents ?? [],
                  states,
                ),
              );
            },
          })),
        );
      } catch {
        setOptions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [value, places, open, states, onPick]);

  return (
    <div className="relative w-full">
      <input
        id={id}
        type="text"
        autoComplete="off"
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && value.trim().length >= 3 && options.length > 0 && (
        <ul
          role="listbox"
          aria-label="Address suggestions"
          className="absolute top-full left-0 z-20 mt-1 w-full overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg"
        >
          {options.map((option) => (
            <li key={option.label} role="option" aria-selected={false}>
              <button
                type="button"
                className="text-body-s w-full cursor-pointer px-3 py-2 text-left hover:bg-gray-50"
                onMouseDown={(event) => event.preventDefault()}
                onClick={async () => {
                  setOpen(false);
                  setOptions([]);
                  await option.pick();
                }}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
