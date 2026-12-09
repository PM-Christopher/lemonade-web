"use client";
import React, { useState } from "react";
import CloseIcon from "@/images/icons/close.svg";
import Switch from "react-switch";
import { useAppDispatch } from "@/redux/hook";
import { useUpdateNotificationSettingsMutation } from "@/features/authentication/mutations";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContentBare, DialogTitle } from "@lemonade/ui";
import type { NotificationSettingChannels } from "@/features/authentication/api";

type NotificationSettingsInterface = {
  toggle: () => void;
  isOpen: boolean;
  settings: Partial<NotificationSettingChannels>;
  renderHeader: () => { title: string; description: string } | undefined;
  type: string;
};

const NotificationSettingsModal: React.FC<NotificationSettingsInterface> = ({
  toggle,
  isOpen,
  settings,
  renderHeader,
  type,
}) => {
  const dispatch = useAppDispatch();
  const updateNotificationSettingsMutation = useUpdateNotificationSettingsMutation();
  const [emailChecked, setEmailChecked] = useState(Boolean(settings.email));
  const [inAppChecked, setInAppChecked] = useState(Boolean(settings.in_app_notification));
  const [seenSettings, setSeenSettings] = useState(settings);
  if (settings !== seenSettings) {
    setSeenSettings(settings);
    setEmailChecked(Boolean(settings.email));
    setInAppChecked(Boolean(settings.in_app_notification));
  }

  const handleChange = (type: string) => {
    if (type === "email") {
      setEmailChecked((prev) => !prev);
    } else if (type === "in-app") {
      setInAppChecked((prev) => !prev);
    }
    handleUpdateSettings(type);
  };

  const handleUpdateSettings = (s_type: string) => {
    const data = {
      type,
      settings: {
        email: s_type === "email" ? !emailChecked : emailChecked,
        in_app_notification: s_type === "in-app" ? !inAppChecked : inAppChecked,
      },
    };
    updateNotificationSettingsMutation.mutate(data, {
      onSuccess: () => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: apiMessage("App settings Updated"),
            type: "success",
          }),
        );
        toggle();
      },
      onError: () => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: "Something went wrong",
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
        <DialogTitle className="sr-only">Notification settings</DialogTitle>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="modal"
              className="laptop:w-160 laptop:rounded-lg w-full rounded-none bg-white p-6 shadow-lg"
              initial={{ y: "50%" }}
              animate={{ y: 0 }}
              exit={{ y: "50%" }}
              transition={{ type: "spring", stiffness: 50, damping: 30 }}
            >
              <div className="">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <p className="text-body-l font-semibold">{renderHeader()?.title}</p>
                    <p className="text-text-grey text-body-s font-normal">
                      {renderHeader()?.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="cursor-pointer" onClick={toggle}>
                      <CloseIcon className="w-2.75" />
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <p className="text-body-l font-normal">In-app notification</p>
                      <Switch
                        onChange={() => {
                          handleChange("in-app");
                        }}
                        checked={inAppChecked}
                        checkedIcon={false}
                        uncheckedIcon={false}
                        onColor="#9BE303"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-body-l font-normal">Email</p>
                      <Switch
                        onChange={() => {
                          handleChange("email");
                        }}
                        checked={emailChecked}
                        checkedIcon={false}
                        uncheckedIcon={false}
                        onColor="#9BE303"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContentBare>
    </Dialog>
  );
};

export default NotificationSettingsModal;
