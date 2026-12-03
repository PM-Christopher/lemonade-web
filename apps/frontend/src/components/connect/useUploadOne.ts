import { useState } from "react";
import { sharedApi } from "@/features/shared";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";

/** Uploads one photo or video and hands back its address, with toasts for failures. */
export function useUploadOne(onUploaded: (url: string) => Promise<unknown>) {
  const dispatch = useAppDispatch();
  const [uploading, setUploading] = useState(false);

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const formData = new FormData();
    formData.append("files[]", file);
    setUploading(true);
    try {
      const result = await sharedApi.uploadMultipleFiles(formData);
      const url = result.images[0];
      if (url) await onUploaded(url);
    } catch (error) {
      dispatch(
        updateToastifyReducer({
          show: true,
          message: errorMessage(error, "We couldn't upload that file."),
          type: "error",
        }),
      );
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading };
}

export const MEDIA_ACCEPT = "image/jpeg,image/png,video/mp4,video/webm,video/quicktime";
