"use client";
import React, { useState } from "react";
import { Dialog, DialogContentBare, DialogDescription, DialogTitle } from "@lemonade/ui";
import CloseIcon from "@/images/icons/close.svg";
import AreaPicker, { type PickedArea } from "@/components/connect/AreaPicker";
import { primaryButtonClass } from "@/lib/ui-classes";

export type LocationIssue = "denied" | "unavailable" | "timeout";
export type DeviceKind = "iphone" | "android" | "mac" | "windows" | "other";

/** Works out the kind of device from the browser's user agent, to show the right steps. */
export function detectDevice(userAgent: string): DeviceKind {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iphone";
  if (/Android/i.test(userAgent)) return "android";
  if (/Macintosh|Mac OS X/i.test(userAgent)) return "mac";
  if (/Windows/i.test(userAgent)) return "windows";
  return "other";
}

const TITLES: Record<LocationIssue, string> = {
  denied: "Location is turned off for Lemonade",
  unavailable: "We couldn't find where you are",
  timeout: "Finding your location is taking too long",
};

const INTROS: Record<LocationIssue, string> = {
  denied:
    "Your browser is blocking location for this site. Allow it and the map will work. Others only ever see your username and an approximate area.",
  unavailable:
    "Your device couldn't work out its position. This is usually a setting on your device, not a problem with your account. Follow these steps, then try again.",
  timeout:
    "Your device didn't answer in time. This is usually a weak connection or Location Services starting up. Follow these steps, then try again.",
};

const BROWSER_ALLOW_STEPS = [
  "Click the lock or settings icon at the left of the address bar.",
  "Open Site settings (or Permissions) and set Location to Allow.",
  "Reload this page, then tap Try again.",
];

const DEVICE_STEPS: Record<DeviceKind, string[]> = {
  mac: [
    "Open the Apple menu, then System Settings, then Privacy & Security, then Location Services.",
    "Turn Location Services on, and switch it on for your browser (Safari, Chrome or Firefox) in the list below.",
    "Turn Wi-Fi on. A Mac works out where it is from nearby Wi-Fi networks, so it can fail on a cable only or with a VPN on.",
    "Come back here and tap Try again.",
  ],
  windows: [
    "Open Settings, then Privacy & security, then Location.",
    "Turn on Location services, and allow your browser to use your location.",
    "Turn Wi-Fi on and switch off any VPN.",
    "Come back here and tap Try again.",
  ],
  iphone: [
    "Open Settings, then Privacy & Security, then Location Services, and turn it on.",
    "Scroll to Safari Websites (or your browser) and choose While Using the App.",
    "Turn Precise Location on for it.",
    "Come back here and tap Try again.",
  ],
  android: [
    "Swipe down from the top and turn Location on.",
    "Open Settings, then Apps, then your browser, then Permissions, then Location, and choose Allow while using the app.",
    "Turn Precise location on.",
    "Come back here and tap Try again.",
  ],
  other: [
    "Turn Location Services on in your device settings.",
    "Allow your browser to use your location.",
    "Turn Wi-Fi on and switch off any VPN.",
    "Come back here and tap Try again.",
  ],
};

type LocationHelpModalProps = {
  issue: LocationIssue | null;
  device: DeviceKind;
  onRetry: () => void;
  onClose: () => void;
  // Saves the area the person tapped when their device cannot find them.
  onChooseArea: (area: PickedArea) => void;
  saving?: boolean;
};

/** Explains why the map could not get a location and what to change to fix it. */
export default function LocationHelpModal({
  issue,
  device,
  onRetry,
  onClose,
  onChooseArea,
  saving = false,
}: LocationHelpModalProps) {
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<PickedArea | null>(null);
  const steps = issue === "denied" ? BROWSER_ALLOW_STEPS : DEVICE_STEPS[device];

  return (
    <Dialog
      open={issue !== null}
      onOpenChange={(open) => {
        if (!open) {
          setChoosing(false);
          setPicked(null);
          onClose();
        }
      }}
    >
      <DialogContentBare className="laptop:w-136 w-[95vw] max-w-none gap-0 rounded-2xl border-0 bg-white p-6">
        {issue && (
          <>
            <div className="flex items-start justify-between gap-3">
              <DialogTitle className="text-body-xl font-sans font-semibold">
                {TITLES[issue]}
              </DialogTitle>
              <button type="button" aria-label="Close" className="cursor-pointer" onClick={onClose}>
                <CloseIcon />
              </button>
            </div>
            {choosing ? (
              <>
                <DialogDescription className="text-text-grey text-body-s mt-2">
                  Tap the map where you are. Zoom in first if you can. Others only see an area about
                  a kilometre wide, never your exact spot.
                </DialogDescription>
                <div className="mt-4">
                  <AreaPicker onPick={setPicked} />
                </div>
                <div className="mt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setChoosing(false)}
                    className="text-body-s cursor-pointer px-3 font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!picked || saving}
                    onClick={() => picked && onChooseArea(picked)}
                    className={`${primaryButtonClass} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {saving ? "Saving..." : "Use this area"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <DialogDescription className="text-text-grey text-body-s mt-2">
                  {INTROS[issue]}
                </DialogDescription>
                <ol className="bg-light_grey text-body-s mt-4 flex list-decimal flex-col gap-3 rounded-xl p-4 pl-9">
                  {steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p className="text-text-grey text-body-s mt-4">
                  Still not working? You can choose your area on a map instead.
                </p>
                <div className="mt-4 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-body-s cursor-pointer px-3 font-semibold"
                  >
                    Not now
                  </button>
                  <button
                    type="button"
                    onClick={() => setChoosing(true)}
                    className="text-light-green text-body-s cursor-pointer px-3 font-semibold"
                  >
                    Choose my area on the map
                  </button>
                  <button type="button" onClick={onRetry} className={primaryButtonClass}>
                    Try again
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </DialogContentBare>
    </Dialog>
  );
}
