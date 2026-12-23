"use client";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { toast, ToastBar, Toaster } from "react-hot-toast";
import { RootState } from "@/redux/store";

export const AlertMessage = () => {
  const dispatch = useDispatch();
  const { showToast } = useSelector((s: RootState) => s.toast);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (showToast.show) {
      timer = setTimeout(() => {
        dispatch(
          updateToastifyReducer({
            show: false,
            type: "success",
            message: "No message.",
          }),
        );
      }, 5000);
    }

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [showToast, dispatch]);

  useEffect(() => {
    // The reset after the timer clears `show`; it must not raise a toast of its own.
    if (showToast.show && showToast.message) {
      if (showToast.type === "success") {
        toast.success(showToast.message);
      } else {
        toast.error(showToast.message);
      }
    }
  }, [showToast]);

  // The wrapper lets clicks through, so a message never blocks the page. Tapping a message closes it.
  return showToast.show ? (
    <div className="pointer-events-none fixed top-4 right-4 z-[99999] w-auto max-w-sm">
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            pointerEvents: "auto",
            cursor: "pointer",
            background: "#BFDF37",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "green",
              secondary: "black",
            },
          },
          error: {
            duration: 3000,
            iconTheme: {
              primary: "red",
              secondary: "white",
            },
          },
        }}
      >
        {(item) => (
          <div className="pointer-events-auto" onClick={() => toast.dismiss(item.id)}>
            <ToastBar toast={item} />
          </div>
        )}
      </Toaster>
    </div>
  ) : null;
};
