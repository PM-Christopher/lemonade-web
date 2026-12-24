"use client";
import { PillTabs } from "@/components/global/PillTabs";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@lemonade/ui";
import CreateTribeModal from "@/modals/tribes/CreateTribeModal";
import { tribeViews } from "@/utils/pageViews";
import { ManageCategoriesLink } from "@/components/categories/ManageCategoriesLink";
import { SearchBox } from "@/components/global/SearchBox";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import TribeListView, { type TribeListFilter } from "@/views/tribes/TribeListView";
import DeletionRequestsView from "@/views/tribes/DeletionRequestsView";
import { useTribeListQuery } from "@/features/tribes/queries";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { PlusIcon } from "lucide-react";
import DateRangePicker, { type DateRange } from "@/components/global/DateRangePicker";
import React, { useState } from "react";

// Tribe list tabs, count and the create-tribe modal.
const TribesClient = () => {
  const [menuOption, setMenuOption] = useState("created");
  const [isCreateTribeModalOpen, setIsCreateTribeModalOpen] = useState(false);
  const { value: searchValue, setValue: setSearchValue, term } = useSearchTerm();
  const [status, setStatus] = useState("all");
  const [range, setRange] = useState<DateRange | null>(null);
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  // Same cache as the "created" tab; only the count is read here.
  const { data: tribeListData } = useTribeListQuery({ enabled: isLoggedIn, search: term });

  const switchOption = (option: string) => {
    setMenuOption(option);
  };

  const toggleCreateTribeModal = () => {
    setIsCreateTribeModalOpen(!isCreateTribeModalOpen);
  };

  return (
    <>
      <section className="mt-6 flex flex-col gap-5">
        <div className={"flex items-center justify-between px-5"}>
          <p className={"font-semiBold text-body-l"}>{tribeListData?.tribes.length ?? 0} Tribes</p>
          <div className={"flex justify-between gap-3"}>
            <SearchBox
              value={searchValue}
              onChange={setSearchValue}
              label="Search tribes"
              placeholder="Search Tribe, ID..."
            />

            <div className="w-40 shrink-0">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger
                  aria-label="Filter by status"
                  className="font-semiBold text-text-grey text-meta h-10 w-full rounded-xl leading-normal"
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="RESTRICTED">Restricted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DateRangePicker value={range} onChange={setRange} />
            <ManageCategoriesLink type="tribes" />
            <div>
              <Button
                className={"bg-gradient-green flex h-10 rounded-xl"}
                onClick={toggleCreateTribeModal}
              >
                <PlusIcon className={"h-3.75 w-3.75 text-white"} />
                <p className={"text-body-l font-medium text-white"}>Create Tribe</p>
              </Button>
            </div>
          </div>
        </div>
        <div className={"flex flex-col gap-2 px-5"}>
          <div className={"border-grey-20 flex flex-col rounded-xl border"}>
            <PillTabs
              items={tribeViews.map((item) => ({ key: item.key, label: item.title }))}
              active={menuOption}
              onChange={switchOption}
            />
            {menuOption === "deletions" ? (
              <DeletionRequestsView />
            ) : (
              <TribeListView
                key={menuOption}
                filter={menuOption as TribeListFilter}
                search={term}
                status={status}
                range={range}
              />
            )}
          </div>
        </div>
      </section>
      <CreateTribeModal isOpen={isCreateTribeModalOpen} toggle={toggleCreateTribeModal} />
    </>
  );
};

export default TribesClient;
