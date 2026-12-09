"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import PeopleMap from "@/components/connect/PeopleMap";
import BackBar from "@/components/connect/BackBar";
import SafetyNotice from "@/components/connect/SafetyNotice";
import LocationHelpModal, {
  detectDevice,
  type LocationIssue,
} from "@/components/connect/Modal/LocationHelpModal";
import ConnectModal from "@/components/connect/Modal/ConnectModal";
import { toFoundUser } from "@/components/connect/toFoundUser";
import { useMapQuery } from "@/features/connect/queries";
import { useUpdateMapMutation } from "@/features/connect/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import type { MapPerson } from "@/features/connect/api";

// Maps the browser's error code to the help shown to the user.
function locationIssueFor(error: GeolocationPositionError): LocationIssue {
  if (error.code === error.PERMISSION_DENIED) return "denied";
  if (error.code === error.TIMEOUT) return "timeout";
  return "unavailable";
}

export default function MapClient() {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useMapQuery();
  const updateMap = useUpdateMapMutation();
  const [locating, setLocating] = useState(false);
  const [selected, setSelected] = useState<MapPerson | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [locationIssue, setLocationIssue] = useState<LocationIssue | null>(null);

  const fail = (message: string) =>
    dispatch(updateToastifyReducer({ show: true, message, type: "error" }));

  const save = (input: { on_map: boolean; latitude?: number; longitude?: number }) =>
    updateMap.mutate(input, {
      onError: (error) => fail(errorMessage(error, "We couldn't update your map settings.")),
    });

  // Asks the browser for a position only when the user chooses to appear.
  const joinMap = () => {
    if (!navigator.geolocation) return fail("Your browser cannot share a location.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        save({ on_map: true, latitude: coords.latitude, longitude: coords.longitude });
      },
      (error) => {
        setLocating(false);
        setLocationIssue(locationIssueFor(error));
      },
      { timeout: 15_000, maximumAge: 5 * 60_000 },
    );
  };

  return (
    <MainLayout>
      <section className="bg-light_grey min-h-screen pb-10">
        <BackBar />
        <div className="laptop:mt-4 mx-auto flex w-full max-w-4xl flex-col gap-4 bg-white p-4 sm:rounded-xl sm:p-6">
          <h1 className="text-body-xl font-semibold">People around you</h1>
          <SafetyNotice />

          {isLoading ? (
            <p className="text-text-grey text-body-s py-10 text-center">Loading map...</p>
          ) : !data?.on_map || !data.center ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-body-s max-w-md">
                Appear on the map to see who is nearby. Others see your username and an approximate
                area, about a kilometre wide, never your exact spot. You can leave at any time.
              </p>
              <Button
                className="bg-gradient-green"
                onClick={joinMap}
                disabled={locating || updateMap.isPending}
              >
                <span className="text-white">
                  {locating ? "Finding you..." : "Show me on the map"}
                </span>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-text-grey text-body-s">
                  {data.users.length === 0
                    ? "No one else nearby yet."
                    : `${data.users.length} nearby. Hover or tap a dot.`}
                </p>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={joinMap}
                    className="text-light-green text-body-s cursor-pointer font-semibold"
                  >
                    Update my area
                  </button>
                  <button
                    type="button"
                    onClick={() => save({ on_map: false })}
                    className="text-body-s cursor-pointer font-semibold text-red-600"
                  >
                    Leave the map
                  </button>
                </div>
              </div>
              <PeopleMap center={data.center} people={data.users} onSelect={setSelected} />
            </>
          )}

          {selected && (
            <div className="border-mid-grey flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
              <div>
                <p className="text-body-s font-semibold">{selected.username}</p>
                <p className="text-text-grey text-meta">{selected.industry}</p>
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline">
                  <Link href={routes.CONNECT_PROFILE(selected.id)}>View profile</Link>
                </Button>
                {selected.connection === "connected" ? (
                  <Button asChild variant="outline">
                    <Link href={routes.CONNECT_CHAT(selected.id)}>Message</Link>
                  </Button>
                ) : (
                  <Button
                    className="bg-gradient-green"
                    disabled={selected.connection === "pending"}
                    onClick={() => setConnecting(true)}
                  >
                    <span className="text-white">
                      {selected.connection === "pending" ? "Request pending" : "Send request"}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          )}
          <LocationHelpModal
            issue={locationIssue}
            device={detectDevice(typeof navigator === "undefined" ? "" : navigator.userAgent)}
            onClose={() => setLocationIssue(null)}
            saving={updateMap.isPending}
            onChooseArea={({ latitude, longitude }) => {
              updateMap.mutate(
                { on_map: true, latitude, longitude },
                {
                  onSuccess: () => setLocationIssue(null),
                  onError: (error) =>
                    fail(errorMessage(error, "We couldn't update your map settings.")),
                },
              );
            }}
            onRetry={() => {
              setLocationIssue(null);
              joinMap();
            }}
          />
          {connecting && selected && (
            <ConnectModal
              users={[toFoundUser(selected)]}
              isOpen
              toggle={() => setConnecting(false)}
            />
          )}
        </div>
      </section>
    </MainLayout>
  );
}
