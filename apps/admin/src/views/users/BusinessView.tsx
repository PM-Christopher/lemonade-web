import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/features/user/queries";
import { ChevronRightIcon, XIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Dialog,
  DialogContentBare,
  DialogTitle,
  FormattedText,
  StatusBadge,
  Button,
} from "@lemonade/ui";
import RocketGreenIcon from "@/icons/rocketIconGreen.svg";
import type { UserBusiness } from "@/features/user/api";
import { images } from "@/lib/images";
import { useImageSet } from "@/components/global/useImageSet";
import { routes } from "@/lib/routes";
import type { BusinessStatus } from "@/features/businesses/api";
import { businessStatusLabel, businessStatusTone } from "@/views/businesses/businessFormat";

const ApproveModal = dynamic(() => import("@/modals/businesses/ApproveModal"), { ssr: false });
const RejectModal = dynamic(() => import("@/modals/businesses/RejectModal"), { ssr: false });

interface BusinessViewProps {
  businesses: UserBusiness[] | null | undefined;
  loading: boolean;
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-3 border-b pb-6">
    <p className="text-body-l font-bold">{title}</p>
    {children}
  </div>
);

// One listing: its status, details and gallery.
const BusinessCard = ({ business }: { business: UserBusiness }) => {
  const gallery = useImageSet(business.gallery, business.name);
  const status = business.status as BusinessStatus;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge
          status={business.status}
          label={businessStatusLabel(status) ?? business.status}
          tone={businessStatusTone(status)}
        />
        <Link
          href={routes.BUSINESS_DETAIL(business.id)}
          className="text-light-green text-body-s font-medium underline"
        >
          Open full page
        </Link>
      </div>
      {business.rejection_reason && (
        <p className="bg-light-grey text-body-s rounded-lg p-3">
          <span className="font-semibold">Reason given: </span>
          {business.rejection_reason}
        </p>
      )}
      <div
        className="relative w-full rounded-xl bg-white bg-cover bg-center bg-no-repeat p-4"
        style={{ backgroundImage: `url(${images.BUSINESS_BG})` }}
      >
        {business.boosted && (
          <div className="absolute top-3 right-3 flex items-center gap-1">
            <RocketGreenIcon className="h-3 w-3" />
            <p className="text-light-green text-meta font-medium">Boosted</p>
          </div>
        )}
        <div className="flex flex-col items-center">
          <Image
            unoptimized
            src={business.image || images.BUSINESS_JOB_LOGO}
            alt={business.name}
            className="border-step-color h-16 w-16 rounded-2xl border object-cover"
            width={64}
            height={64}
          />
          <p className="text-body-l mt-2 text-center font-semibold">{business.name}</p>
          <p className="text-text-grey text-body-s text-center font-medium">
            {[business.city, business.country].filter(Boolean).join(", ")}
          </p>
          {business.service_rate_naira && (
            <p className="text-body-s mt-1 font-semibold">
              ₦{Number(business.service_rate_naira).toLocaleString()}/hr
            </p>
          )}
          <p className="bg-mid-grey mt-2 rounded-xl px-2 py-1 text-sm font-medium">
            {business.rating.toFixed(1)}
          </p>
        </div>
      </div>
      <Section title="About business">
        <FormattedText text={business.description} className="text-light-black text-body-s" />
      </Section>
      <Section title="Business categories">
        <p className="text-light-black text-body-s font-normal">{business.categories.join(", ")}</p>
      </Section>
      <Section title="Services">
        <p className="text-light-black text-body-s font-normal">{business.services.join(", ")}</p>
      </Section>
      {business.gallery.length > 0 && (
        <Section title="Portfolio Gallery">
          <div className="flex flex-wrap gap-1">
            {business.gallery.map((src) => (
              <button
                key={src}
                type="button"
                aria-label="View portfolio image larger"
                onClick={() => gallery.open(src)}
                className="cursor-zoom-in"
              >
                <Image
                  unoptimized
                  src={src}
                  alt="Portfolio"
                  className="h-42.5 w-42.5 rounded-sm object-cover"
                  width={170}
                  height={170}
                />
              </button>
            ))}
          </div>
        </Section>
      )}
      {gallery.viewer}
    </div>
  );
};

// One row in the list. Clicking it opens the full details.
const BusinessRow = ({ business, onOpen }: { business: UserBusiness; onOpen: () => void }) => {
  const status = business.status as BusinessStatus;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="hover:bg-light-grey flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left"
    >
      <Image
        unoptimized
        src={business.image || images.BUSINESS_JOB_LOGO}
        alt=""
        className="border-step-color h-12 w-12 shrink-0 rounded-xl border object-cover"
        width={48}
        height={48}
      />
      <div className="min-w-0 flex-1">
        <p className="text-body-l truncate font-semibold">{business.name}</p>
        <p className="text-text-grey text-body-s truncate">
          {[business.city, business.country].filter(Boolean).join(", ") || "No location"}
        </p>
      </div>
      <StatusBadge
        status={business.status}
        label={businessStatusLabel(status) ?? business.status}
        tone={businessStatusTone(status)}
      />
      <ChevronRightIcon className="text-text-grey h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  );
};

// The full listing in a pop-up, with approve and reject for a pending one.
const BusinessDetailsModal = ({
  business,
  onClose,
}: {
  business: UserBusiness | null;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  // After a decision the list shows the new status.
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [...userKeys.all(), "business"] });
  const pending = business?.status === "PENDING";

  return (
    <>
      <Dialog open={business !== null} onOpenChange={(open) => !open && onClose()}>
        <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
          <DialogTitle className="sr-only">Business details</DialogTitle>
          <div className="flex max-h-[85vh] w-160 max-w-[92vw] flex-col rounded-xl bg-white">
            <div className="flex items-center justify-between border-b p-4">
              <p className="text-body-xl font-semibold">Business details</p>
              <button type="button" aria-label="Close" onClick={onClose}>
                <XIcon />
              </button>
            </div>
            <div className="overflow-y-auto p-4">
              {business && <BusinessCard business={business} />}
            </div>
            {pending && (
              <div className="flex justify-end gap-2 border-t p-4">
                <Button
                  variant="danger"
                  className="h-11 px-5"
                  type="button"

                  onClick={() => setRejectOpen(true)}
                >
                  <span className="text-body-l font-medium">Reject</span>
                </Button>
                <Button
                  variant="brand"
                  className="h-11 px-5"
                  type="button"

                  onClick={() => setApproveOpen(true)}
                >
                  <span className="text-body-l font-medium">Approve</span>
                </Button>
              </div>
            )}
          </div>
        </DialogContentBare>
      </Dialog>
      {business && (
        <>
          <ApproveModal
            isOpen={approveOpen}
            toggle={() => {
              setApproveOpen(false);
              void refresh();
            }}
            id={business.id}
          />
          <RejectModal
            isOpen={rejectOpen}
            toggle={() => {
              setRejectOpen(false);
              void refresh();
            }}
            id={business.id}
          />
        </>
      )}
    </>
  );
};

const BusinessView = ({ businesses, loading }: BusinessViewProps) => {
  const [openId, setOpenId] = useState<string | null>(null);

  if (!businesses || businesses.length === 0) {
    return (
      <p className="text-text-grey text-body-s p-6 font-normal">
        {loading ? "Loading..." : "This user has no business listed."}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-6">
      <p className="text-text-grey text-body-s">
        {businesses.length} {businesses.length === 1 ? "listing" : "listings"}. Select one to see
        the details.
      </p>
      {businesses.map((business) => (
        <BusinessRow key={business.id} business={business} onOpen={() => setOpenId(business.id)} />
      ))}
      <BusinessDetailsModal
        business={businesses.find((business) => business.id === openId) ?? null}
        onClose={() => setOpenId(null)}
      />
    </div>
  );
};

export default BusinessView;
