"use client";
import { UnderlineTabs } from "@/components/global/UnderlineTabs";
import { routes } from "@/lib/routes";
import { useNavigation } from "@/hooks/useNavigation";
import React, { useState } from "react";
import Upcoming from "@/components/events/views/Organizer/Upcoming";
import PastEvent from "@/components/events/views/Organizer/PastEvent";
import Draft from "@/components/events/views/Organizer/Draft";
import Pending from "@/components/events/views/Organizer/Pending";
import PaymentSettingsModal from "@/components/events/Modals/PaymentSettingsModal";
import { PlusIcon } from "lucide-react";
import { useMediaQuery } from "react-responsive";

import { useOrganizerEventsQuery } from "@/features/events/queries";

type OrganizerSectionInterface = {
  activatePaymentModal: () => void;
  togglePaymentModel: boolean;
};

const OrganizerSectionView: React.FC<OrganizerSectionInterface> = ({
  activatePaymentModal,
  togglePaymentModel,
}) => {
  const isMobile = useMediaQuery({ query: "(max-width: 1023px)" });
  const { push } = useNavigation();
  const [orOption, setOrOption] = useState("upcoming");
  const { data: organizer_events, isLoading: eventsLoading } = useOrganizerEventsQuery();

  // Everything sent for review, so a published event never disappears while it waits.
  const underReview = [
    ...(organizer_events?.pending ?? []),
    ...(organizer_events?.suspended ?? []),
    ...(organizer_events?.rejected ?? []),
  ];

  const renderView = () => {
    switch (orOption) {
      case "upcoming":
        return <Upcoming events={organizer_events?.upcoming ?? []} loading={eventsLoading} />;
      case "past":
        return <PastEvent events={organizer_events?.past ?? []} loading={eventsLoading} />;
      case "pending":
        return <Pending events={underReview} loading={eventsLoading} />;
      case "draft":
        return <Draft events={organizer_events?.drafts ?? []} loading={eventsLoading} />;
      default:
        return <Upcoming events={organizer_events?.upcoming ?? []} loading={eventsLoading} />;
    }
  };

  const switchOption = (option: string) => {
    setOrOption(option);
  };

  return (
    <>
      <div className="laptop:justify-between flex items-center justify-center border-b bg-white px-4 pt-2 pb-px">
        <div className="flex gap-10">
          <UnderlineTabs
            bare
            ariaLabel="Organizer events"
            items={[
              { label: "Upcoming", key: "upcoming" },
              { label: "Past events", key: "past" },
              { label: "Pending", key: "pending" },
              { label: "Draft", key: "draft" },
            ]}
            active={orOption}
            onChange={switchOption}
          />
        </div>
      </div>

      <section className="mt-4 flex flex-col items-center px-2.5">
        {/*<EmptyEvent />*/}
        {renderView()}
        <PaymentSettingsModal toggle={activatePaymentModal} option={togglePaymentModel} />
      </section>
      {isMobile && (
        <div
          className="bg-gradient-green fixed right-4 bottom-62.5 flex h-15 w-15 cursor-pointer items-center justify-center rounded-full p-4 text-white"
          onClick={() => push(routes.EVENT_CREATE)}
        >
          <PlusIcon className="h-4.75 w-4.75" />
        </div>
      )}
    </>
  );
};

export default OrganizerSectionView;
