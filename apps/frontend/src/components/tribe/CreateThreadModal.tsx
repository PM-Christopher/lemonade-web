"use client";
import React, { useRef, useState } from "react";
import CloseIcon from "@/images/icons/close.svg";
import ImageIcon from "@/images/icons/image.svg";
import VideoIcon from "@/images/icons/video-camera.svg";
import CloseRedIcon from "@/images/icons/closeRedIcon.svg";
import PollIcon from "@/images/icons/votes.svg";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createThreadSchema, type CreateThreadInput } from "@/features/tribes/schema";
import { applyServerErrors } from "@/lib/form-errors";
import { SubmitButton } from "@/components/global/SubmitButton";
import { useCreateThreadMutation } from "@/features/tribes/mutations";
import { useCreatePublicPostMutation } from "@/features/posts/mutations";
import { useAppDispatch } from "@/redux/hook";
import { useMediaQuery } from "react-responsive";
import { tribesApi } from "@/features/tribes/api";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import "react-datepicker/dist/react-datepicker.css";
import Image from "next/image";
import DatePicker from "react-datepicker";
import { Dialog, DialogContentBare, DialogTitle, FieldError } from "@lemonade/ui";
import { errorMessage } from "@/lib/api-error";
import { Paperclip } from "lucide-react";
import { sharedApi } from "@/features/shared";
import type { ThreadAttachment } from "./ThreadAttachments";

type CreateThreadInterface = {
  toggle: () => void;
  isOpen: boolean;
  tribe_id: number | undefined;
  // Creating a thread needs the tribe id; the thread lists are keyed by slug.
  tribe_slug: string;
  // Posts to everyone instead of one tribe, so there are no polls.
  isPublic?: boolean;
};

const CreateThreadModal: React.FC<CreateThreadInterface> = ({
  toggle,
  isOpen,
  tribe_id,
  tribe_slug,
  isPublic = false,
}) => {
  const isMobile = useMediaQuery({ query: "(max-width: 1023px)" });
  const dispatch = useAppDispatch();
  const createThreadMutation = useCreateThreadMutation(tribe_slug);
  const publicPostMutation = useCreatePublicPostMutation();
  const [mediaFiles, setMediaFiles] = useState<string[]>([]);
  const [videoFiles, setVideoFiles] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);
  const [attachments, setAttachments] = useState<ThreadAttachment[]>([]);
  const [pollTitle, setPollTitle] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>([""]);
  const [pollStart, setPollStart] = useState("");
  const [pollEnd, setPollEnd] = useState("");
  const [poll, setPoll] = useState(false);
  const [pollDone, setPollDone] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<CreateThreadInput>({
    resolver: zodResolver(createThreadSchema),
    defaultValues: {
      topic: "",
      thoughts: "",
      media: [],
      videos: [],
      tags: [],
      polls: false,
    },
    mode: "onTouched",
  });

  const handleImageInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleVideoInput = () => {
    if (videoFileInputRef.current) {
      videoFileInputRef.current.click();
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const maxSizeInBytes = 2 * 1024 * 1024; // 2MB

      const formData = new FormData();
      const oversizedFiles: string[] = [];

      Array.from(files).forEach((file) => {
        if (file.size > maxSizeInBytes) {
          oversizedFiles.push(file.name);
        } else {
          formData.append("files[]", file);
        }
      });

      if (oversizedFiles.length > 0) {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: `The following files exceed 2MB: ${oversizedFiles.join(", ")}`,
            type: "error",
          }),
        );
      }

      if (formData.has("files[]")) {
        try {
          const result = await tribesApi.uploadMultiple(formData);
          setMediaFiles((prev) => [...prev, ...result.images]);
          setValue("media", result.images);
          dispatch(
            updateToastifyReducer({
              show: true,
              message: "Images uploaded",
              type: "success",
            }),
          );
        } catch (err) {
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(err, "Error"),
              type: "error",
            }),
          );
        }
      }
    }
    // Reset file input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (imageToRemove: string) => {
    setMediaFiles((prevImages) => prevImages.filter((image) => image !== imageToRemove));
  };

  const handleVideoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append(`files[]`, file); // Add each file to the `file[]` key
      });
      try {
        const result = await tribesApi.uploadMultiple(formData);
        setVideoFiles((prev) => [...prev, ...result.images]);
        setValue("videos", result.images);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: "Videos uploaded",
            type: "success",
          }),
        );
      } catch (err) {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(err, "error"),
            type: "error",
          }),
        );
      }
    }
  };

  const updateAttachments = (next: ThreadAttachment[]) => {
    setAttachments(next);
    setValue("attachments", next);
  };

  const handleAttachment = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const uploaded = await sharedApi.uploadAttachment(formData);
      updateAttachments([...attachments, uploaded]);
    } catch (err) {
      dispatch(
        updateToastifyReducer({
          show: true,
          message: errorMessage(err, "Could not upload the file"),
          type: "error",
        }),
      );
    }
  };

  const removeVideo = (videoToRemove: string) => {
    setVideoFiles((prevVideos) => prevVideos.filter((video) => video !== videoToRemove));
  };

  const onSubmit = (values: CreateThreadInput) => {
    const hasPolls = values.polls || false;
    let thread_polls = null;
    if (poll) {
      thread_polls = {
        title: pollTitle,
        options: pollOptions,
        start_at: pollStart,
        end_at: pollEnd,
      };
    }
    const data = { ...values, polls: hasPolls, thread_polls };
    // Close right away; the page shows the upload. A failure reopens the form with its content.
    toggle();
    const callbacks = {
      onSuccess: () => {
        dispatch(
          updateToastifyReducer({
            show: true,
            message: apiMessage(isPublic ? "Post shared" : "Thread created"),
            type: "success",
          }),
        );
        reset();
        setAttachments([]);
      },
      onError: (error: Error) => {
        toggle();
        if (applyServerErrors(error, setError, ["topic", "thoughts"])) return;
        dispatch(
          updateToastifyReducer({
            show: true,
            message: isPublic ? "Error sharing post" : "Error creating thread",
            type: "error",
          }),
        );
      },
    };

    if (isPublic) {
      publicPostMutation.mutate(
        {
          topic: values.topic,
          thoughts: values.thoughts,
          media: values.media,
          videos: values.videos,
          attachments: values.attachments,
          tags: values.tags,
        },
        callbacks,
      );
      return;
    }

    createThreadMutation.mutate({ tribeId: tribe_id as number, data }, callbacks);
  };

  const addPollOption = () => {
    setPollOptions([...pollOptions, ""]);
  };

  const updatePollOption = (index: number, value: string) => {
    const updatedOptions = [...pollOptions];
    updatedOptions[index] = value;
    setPollOptions(updatedOptions);
  };

  const removePollOption = (index: number) => {
    setPollOptions(pollOptions.filter((_, i) => i !== index));
  };

  const filledOptions = pollOptions.filter((option) => option.trim()).length;
  // Mirrors the poll rules in CreateTribeThreadRequest.
  const isPollReady =
    Boolean(pollTitle.trim() && pollStart && pollEnd) &&
    filledOptions === pollOptions.length &&
    filledOptions >= 2 &&
    new Date(pollEnd) > new Date(pollStart);

  const handlePolls = () => {
    setPollDone(false);
    setPoll(!poll);
    setValue("polls", !poll);
  };

  if (pollOptions.length === 0) {
    setPollOptions([""]);
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) toggle();
      }}
    >
      <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">{isPublic ? "Create post" : "Create thread"}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="laptop:h-full laptop:w-200 flex h-screen w-screen flex-col rounded-xl bg-white">
            <div className={`p-6`}>
              <div className="flex items-center justify-end gap-3">
                <div>
                  <SubmitButton loading={isSubmitting} title="Post" isValid={isValid} />
                </div>
                <div className="cursor-pointer" onClick={toggle}>
                  <CloseIcon />
                </div>
              </div>
              <div className="mt-2">
                <div className="grid gap-2">
                  <input
                    id="tribe-name"
                    type="text"
                    className="text-body-xl border-0 font-sans font-semibold shadow-none focus:border-0 focus:border-transparent focus:ring-0 focus:outline-none"
                    placeholder="Topic"
                    {...register("topic")}
                  />
                  <FieldError message={errors.topic?.message} />
                </div>
                <div className="mt-4 grid gap-2">
                  <textarea
                    id="tribe-name"
                    className="text-body-l h-40 resize-none border-0 font-sans font-normal shadow-none focus:border-transparent focus:ring-0 focus:outline-none"
                    placeholder="Share your thoughts..."
                    {...register("thoughts")}
                  />
                  <FieldError message={errors.thoughts?.message} />
                </div>
                <div className="flex flex-col gap-10">
                  <div className={"flex gap-2"}>
                    {mediaFiles &&
                      mediaFiles.length > 0 &&
                      mediaFiles.map((media, index) => (
                        <div key={index} className="relative inline-block h-50 w-50">
                          <Image
                            src={media}
                            alt="event_image"
                            width={200}
                            height={200}
                            className="h-full w-full rounded"
                          />

                          <div
                            className="absolute top-2 right-2 z-10 flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full bg-white shadow"
                            onClick={() => removeImage(media)}
                          >
                            <span className="font-semibold text-black">X</span>
                          </div>
                        </div>
                      ))}
                  </div>
                  {videoFiles &&
                    videoFiles.length > 0 &&
                    videoFiles.map((media, index) => (
                      <div className="relative inline-block h-50 w-50" key={index}>
                        <video
                          src={media}
                          controls
                          width={200}
                          height={200}
                          className="h-full w-full rounded"
                        />

                        <div
                          className="absolute top-2 right-2 z-10 flex h-7.5 w-7.5 cursor-pointer items-center justify-center rounded-full bg-white shadow"
                          onClick={() => removeVideo(media)}
                        >
                          <span className="font-semibold text-black">X</span>
                        </div>
                      </div>
                    ))}
                  {attachments.length > 0 && (
                    <ul className="flex flex-col gap-1">
                      {attachments.map((file) => (
                        <li
                          key={file.url}
                          className="bg-light_grey flex items-center justify-between gap-3 rounded-lg px-3 py-2"
                        >
                          <span className="text-body-s truncate">{file.name}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${file.name}`}
                            className="font-semibold"
                            onClick={() =>
                              updateAttachments(attachments.filter((item) => item.url !== file.url))
                            }
                          >
                            X
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {poll && pollDone && (
                    <div className="bg-light_grey flex items-center justify-between gap-3 rounded-xl p-4">
                      <p className="text-body-s min-w-0 truncate font-sans font-semibold">
                        Poll: {pollTitle} ({pollOptions.length} options)
                      </p>
                      <button
                        type="button"
                        className="text-light-green text-body-s font-sans font-semibold"
                        onClick={() => setPollDone(false)}
                      >
                        Edit poll
                      </button>
                    </div>
                  )}
                  {poll && !pollDone && (
                    <div className="grid gap-3">
                      <input
                        id="tribe-name"
                        type="text"
                        className="text-body-xl border-0 font-sans font-semibold shadow-none focus:border-0 focus:border-transparent focus:ring-0 focus:outline-none"
                        placeholder="Poll title"
                        onChange={(e) => {
                          setPollTitle(e.target.value);
                        }}
                        value={pollTitle}
                      />

                      <div className="flex flex-col gap-2">
                        {pollOptions.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <input
                              type="text"
                              className="text-body-l w-75 rounded-md border border-gray-300 px-3 py-2 font-sans shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                              placeholder={`Option ${index + 1}`}
                              onChange={(e) => updatePollOption(index, e.target.value)}
                              value={option}
                            />
                            {pollOptions.length > 1 && index > 0 && (
                              <CloseRedIcon
                                className="cursor-pointer"
                                onClick={() => removePollOption(index)}
                              />
                            )}
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="bg-gradient-green w-25 rounded-md py-2 font-sans font-semibold text-white shadow-sm hover:bg-indigo-600"
                        onClick={addPollOption}
                      >
                        Add Option
                      </button>

                      <div className="mt-2 flex gap-2">
                        <DatePicker
                          selected={pollStart ? new Date(pollStart) : null}
                          onChange={(date: Date | null) => {
                            if (date) {
                              // Update start date
                              setPollStart(date.toISOString());
                              // Adjust end date if it's before the new start date
                              if (pollEnd && new Date(pollEnd) < date) {
                                setPollEnd(date.toISOString());
                              }
                            }
                          }}
                          showTimeSelect
                          timeFormat="HH:mm"
                          timeIntervals={15}
                          dateFormat="yyyy-MM-dd HH:mm"
                          className="font-semi-normal text-meta w-50 cursor-pointer rounded-lg font-sans leading-normal shadow-none"
                          placeholderText="Poll start date and time"
                        />

                        <DatePicker
                          selected={pollEnd ? new Date(pollEnd) : null}
                          onChange={(date: Date | null) => {
                            if (date) {
                              // Ensure end date is not before start date
                              setPollEnd(date.toISOString());
                            }
                          }}
                          showTimeSelect
                          timeFormat="HH:mm"
                          timeIntervals={15}
                          dateFormat="yyyy-MM-dd HH:mm"
                          className="font-semi-normal text-meta w-50 cursor-pointer rounded-lg font-sans leading-normal shadow-none"
                          placeholderText="Poll end date and time"
                        />
                      </div>

                      {!isPollReady && (
                        <p className="text-text-grey text-meta font-sans">
                          Add a title, two or more options, and an end time after the start.
                        </p>
                      )}
                      <button
                        type="button"
                        className="bg-gradient-green w-25 rounded-md py-2 font-sans font-semibold text-white disabled:opacity-50"
                        disabled={!isPollReady}
                        onClick={() => setPollDone(true)}
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {isMobile ? (
              <div className="bg-mid-grey fixed bottom-0 flex w-full items-center gap-6 rounded-br-xl rounded-bl-xl p-4">
                <ImageIcon className="cursor-pointer" onClick={handleImageInput} />
                <VideoIcon className="cursor-pointer" onClick={handleVideoInput} />
                {!isPublic && <PollIcon className="cursor-pointer" onClick={handlePolls} />}
                <button
                  type="button"
                  aria-label="Attach a file"
                  disabled={attachments.length >= 5}
                  onClick={() => attachmentInputRef.current?.click()}
                >
                  <Paperclip className="h-5 w-5" />
                </button>
                <div className="ml-4 flex cursor-pointer">
                  <p>+ Add tags</p>
                </div>
              </div>
            ) : (
              <div className="bg-mid-grey flex items-center gap-6 rounded-br-xl rounded-bl-xl p-4">
                <ImageIcon className="cursor-pointer" onClick={handleImageInput} />
                <VideoIcon className="cursor-pointer" onClick={handleVideoInput} />
                {!isPublic && <PollIcon className="cursor-pointer" onClick={handlePolls} />}
                <button
                  type="button"
                  aria-label="Attach a file"
                  disabled={attachments.length >= 5}
                  onClick={() => attachmentInputRef.current?.click()}
                >
                  <Paperclip className="h-5 w-5" />
                </button>
                <div className="ml-4 flex cursor-pointer">
                  <p>+ Add tags</p>
                </div>
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            multiple={true}
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <input
            type="file"
            accept="video/*"
            ref={videoFileInputRef}
            style={{ display: "none" }}
            onChange={handleVideoChange}
          />
          <input
            type="file"
            accept=".pdf,.doc,.docx,.mp3,.wav,.m4a,.aac,.ogg"
            ref={attachmentInputRef}
            style={{ display: "none" }}
            onChange={handleAttachment}
          />
        </form>
      </DialogContentBare>
    </Dialog>
  );
};

export default CreateThreadModal;
