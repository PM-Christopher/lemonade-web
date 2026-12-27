import React from "react";
import { XIcon } from "lucide-react";
import { Dialog, DialogContentBare, DialogTitle, Button } from "@lemonade/ui";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useReactivateTribeMutation } from "@/features/tribes/mutations";
import { updateToastifyReducer } from "@/redux/toastifySlice";

interface TribeStatusModalProps {
  isOpen: boolean;
  toggle: () => void;
  id?: string;
}

// Confirms reactivating a restricted tribe. Named TribeStatusModal (an
// existing stub file) rather than "ReactivateTribeModal" since it's the
// counterpart to RestrictTribeModal/DeleteTribeModal's flag-tribe actions.
function TribeStatusModal({ isOpen, toggle, id }: TribeStatusModalProps) {
  const dispatch = useDispatch<AppDispatch>();
  const reactivateTribeMutation = useReactivateTribeMutation(id);

  const submitAction = () => {
    if (!id) return;
    reactivateTribeMutation.mutate(undefined, {
      onSuccess: () => {
        toggle();
      },
      onError: (error) => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: error?.message || "Something went wrong",
            type: "error",
          }),
        );
      },
    });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) toggle();
      }}
    >
      <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">Reactivate Tribe</DialogTitle>
        <div className="w-90 rounded-xl bg-white pt-4 pb-1">
          <div className={"px-4 py-1"}>
            <div className="flex items-center justify-between">
              <p className="text-body-xl font-sans font-semibold">Reactivate Tribe</p>
              <div className="cursor-pointer" onClick={toggle}>
                <XIcon />
              </div>
            </div>
          </div>
          <div className={"flex flex-col gap-4 px-4 py-4"}>
            <p className={"text-light-black text-body-s font-normal"}>
              Are you sure you want to reactivate this Tribe? Tribe activities will resume.
            </p>
            <div className={"flex justify-between gap-2.5"}>
              <Button variant="outline" size="xl" className="w-39" onClick={toggle}>
                Cancel
              </Button>
              <Button
                variant="brand"
                size="xl"
                className="w-39"
                onClick={submitAction}
                disabled={reactivateTribeMutation.isPending}
              >
                {reactivateTribeMutation.isPending ? "Activating..." : "Activate"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
}

export default TribeStatusModal;
