import React from "react";
import CloseIcon from "@/images/icons/close.svg";
import ChevronRightFilled from "@/images/icons/chevronRightFilled.svg";
import { Dialog, DialogContentBare, DialogTitle, StatusBadge } from "@lemonade/ui";

interface Promotion {
  name?: string;
  status?: string;
  promotion_date?: string;
  breakdown?: string[];
}

type PDInterface = {
  toggle: () => void;
  isOpen: boolean;
  promotion: Promotion | null;
};

const PromotionDetailsModal: React.FC<PDInterface> = ({ toggle, isOpen, promotion }) => {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) toggle();
      }}
    >
      <DialogContentBare className="w-[calc(100vw-2rem)] max-w-120 gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">{promotion?.name || "Promotion details"}</DialogTitle>
        <div className="w-full rounded-lg bg-white p-6">
          <div className="flex items-center justify-end">
            <div className="flex items-center gap-2">
              <div className="cursor-pointer" onClick={toggle}>
                <CloseIcon />
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex flex-col">
              <p className="tracking-custom text-body-xl font-sans font-semibold">
                {promotion?.name}
              </p>
              <StatusBadge
                status={promotion?.status === "active" ? "Active" : "Pending"}
                className="mt-1 w-fit"
              />
              <div className="bg-green-tint mt-4 rounded-xl p-4">
                <p className="tracking-custom text-mid-green text-body-s text-center font-sans leading-6 font-semibold">
                  Scheduled for {promotion?.promotion_date}
                </p>
              </div>
              <div className="bg-mid-grey mt-4 rounded-xl p-6">
                <p className="text-body-l font-sans font-semibold">BREAKDOWN</p>
                <div className="mt-3 flex flex-col">
                  {promotion?.breakdown &&
                    promotion.breakdown.length > 0 &&
                    promotion.breakdown.map((item, index: number) => (
                      <div className="my-2.5 flex items-center gap-2" key={index}>
                        <ChevronRightFilled />
                        <p className="tracking-custom text-black-light text-body-s font-sans font-normal">
                          {item}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
};

export default PromotionDetailsModal;
