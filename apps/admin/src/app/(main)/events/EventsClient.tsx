"use client";
import { selectClass } from "@/lib/ui-classes";
import { PillTabs } from "@/components/global/PillTabs";
import React, { useState } from "react";
import AffiliateView from "@/views/events/AffiliateView";
import { UploadIcon } from "lucide-react";
import DateRangePicker, { type DateRange } from "@/components/global/DateRangePicker";
import { eventViews } from "@/utils/pageViews";
import EventView from "@/views/events/EventView";
import PendingEventsView from "@/views/events/PendingEventsView";
import PromotionView from "@/views/tribes/PromotionView";
import MemberCampaignsView from "@/views/events/MemberCampaignsView";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { useEventListQuery } from "@/features/events/queries";
import { useExportCsvMutation } from "@/features/exports/mutations";
import { capitalizeWords, downloadCSV } from "@/utils/helper";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { Button } from "@lemonade/ui";
import { SearchBox } from "@/components/global/SearchBox";
import useSearchParams from "@/hooks/useSearchParams";
import { useSearchTerm } from "@/hooks/useSearchTerm";

const EVENT_STATUSES = [
  "active",
  "pending",
  "rejected",
  "suspended",
  "closed",
  "draft",
  "inactive",
];

const PROMOTION_STATUSES = ["pending", "scheduled", "completed"];
const MEMBER_PROMOTION_STATUSES = ["active", "completed", "stopped"];

const EventsClient = () => {
  const { searchParams } = useSearchParams();
  // The dashboard links here with ?tab=pending.
  const [menuOption, setMenuOption] = useState(
    searchParams?.get("tab") === "pending" ? "pending" : "events",
  );
  const dispatch = useDispatch<AppDispatch>();
  const { value: searchValue, setValue: setSearchValue, term } = useSearchTerm();
  const [status, setStatus] = useState("");
  const [range, setRange] = useState<DateRange | null>(null);

  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const { data: eventData } = useEventListQuery(menuOption, {
    enabled: isLoggedIn && menuOption !== "member-promotions",
    search: term,
  });
  const [isLoading, setLoading] = useState(false);
  const exportCsv = useExportCsvMutation();
  const switchOption = (option: string) => {
    setMenuOption(option);
    setStatus("");
  };

  const renderViews = () => {
    switch (menuOption) {
      case "events":
        return <EventView key={term} pageData={eventData} status={status} range={range} />;
      case "pending":
        return <PendingEventsView key={term} pageData={eventData} range={range} />;
      case "affiliates":
        return <AffiliateView key={term} pageData={eventData} range={range} />;
      case "promotions":
        return <PromotionView key={term} pageData={eventData} status={status} range={range} />;
      case "member-promotions":
        return <MemberCampaignsView status={status} />;
      default:
        return <></>;
    }
  };

  const exportFunc = () => {
    setLoading(true);
    exportCsv.mutate("events", {
      onSuccess: (csv) => {
        setLoading(false);
        downloadCSV(csv, "events.csv");
        dispatch(
          updateToastifyReducer({
            show: true,
            message: `Downloaded `,
            type: "success",
          }),
        );
      },
      onError: (error) => {
        setLoading(false);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: error?.message || `Something went wrong`,
            type: "error",
          }),
        );
      },
    });
  };

  return (
    <section className="mt-6 flex flex-col gap-5">
      <div className={"flex justify-between px-5"}>
        <p className={"font-semiBold text-body-l"}>
          {eventData && "events" in eventData ? eventData.events.length : 0} Events
        </p>
        <div className={"flex justify-between gap-3"}>
          <SearchBox
            value={searchValue}
            onChange={setSearchValue}
            label="Search events"
            placeholder="Search event, ID..."
          />
          {(menuOption === "events" ||
            menuOption === "promotions" ||
            menuOption === "member-promotions") && (
            <select
              aria-label="Filter by status"
              className={`${selectClass} h-10 w-auto`}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {(menuOption === "events"
                ? EVENT_STATUSES
                : menuOption === "member-promotions"
                  ? MEMBER_PROMOTION_STATUSES
                  : PROMOTION_STATUSES
              ).map((option) => (
                <option key={option} value={option}>
                  {capitalizeWords(option)}
                </option>
              ))}
            </select>
          )}
          <DateRangePicker value={range} onChange={setRange} />

          {menuOption === "events" && (
            <>
              <div>
                <Button onClick={exportFunc} className={"bg-gradient-green flex h-10 rounded-xl"}>
                  <UploadIcon className={"h-3.75 w-3.75 text-white"} />
                  <p className={"text-body-l font-medium text-white"}>
                    {isLoading ? "Exporting..." : "Export"}
                  </p>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className={"flex flex-col px-5"}>
        <div className={"border-grey-20 flex flex-col rounded-xl border"}>
          <PillTabs
            items={eventViews.map((item) => ({ key: item.key, label: item.title }))}
            active={menuOption}
            onChange={switchOption}
          />
          {renderViews()}
        </div>
      </div>
    </section>
  );
};
export default EventsClient;
