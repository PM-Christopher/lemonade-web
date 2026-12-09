"use client";
import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type PickedArea = { latitude: number; longitude: number };

type AreaPickerProps = {
  onPick: (area: PickedArea) => void;
};

// Roughly the middle of Nigeria, so the whole country is in view to start.
const START: [number, number] = [9.08, 8.68];

/** A small map where tapping a spot marks the area, shown as a circle about a kilometre wide. */
export default function AreaPicker({ onPick }: AreaPickerProps) {
  const holder = useRef<HTMLDivElement>(null);
  const pick = useRef(onPick);

  useEffect(() => {
    pick.current = onPick;
  }, [onPick]);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    // Leaflet needs the browser, so it loads after mount.
    void import("leaflet").then((L) => {
      if (cancelled || !holder.current) return;
      map = L.map(holder.current).setView(START, 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 16,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      let area: import("leaflet").Circle | undefined;
      map.on("click", (event) => {
        const { lat, lng } = event.latlng;
        area?.remove();
        area = L.circle([lat, lng], {
          radius: 1000,
          color: "#2f9e44",
          fillColor: "#2f9e44",
          fillOpacity: 0.3,
        }).addTo(map!);
        pick.current({ latitude: lat, longitude: lng });
      });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div ref={holder} className="isolate h-72 w-full rounded-xl" aria-label="Map. Tap your area." />
  );
}
