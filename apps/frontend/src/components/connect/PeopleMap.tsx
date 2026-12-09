"use client";
import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { ConnectMap, MapPerson } from "@/features/connect/api";

/** Text only, never HTML, since names are typed by users. */
function miniProfile(person: MapPerson) {
  const box = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = person.username;
  box.appendChild(name);
  const detail = document.createElement("div");
  detail.textContent = person.industry ?? `Lemon ${person.lemon_id}`;
  box.appendChild(detail);
  return box;
}

type PeopleMapProps = {
  center: NonNullable<ConnectMap["center"]>;
  people: MapPerson[];
  onSelect: (person: MapPerson) => void;
};

export default function PeopleMap({ center, people, onSelect }: PeopleMapProps) {
  const holder = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);

  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    // Leaflet needs the browser, so it loads after mount.
    void import("leaflet").then((L) => {
      if (cancelled || !holder.current) return;
      map = L.map(holder.current).setView([center.latitude, center.longitude], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 16,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      people.forEach((person, index) => {
        // Positions are rounded, so people in one area are fanned out to stay clickable.
        const angle = index * 2.4;
        L.marker(
          [person.latitude + Math.sin(angle) * 0.003, person.longitude + Math.cos(angle) * 0.003],
          {
            icon: L.divIcon({
              className: "people-pulse",
              html: '<span class="people-pulse-ring"></span><span class="people-pulse-dot"></span>',
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            }),
            title: person.username,
          },
        )
          .addTo(map!)
          .bindTooltip(miniProfile(person))
          .on("click", () => select.current(person));
      });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [center.latitude, center.longitude, people]);

  return <div ref={holder} className="isolate h-[60vh] w-full rounded-xl" aria-label="Map" />;
}
