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
import { useCreatePostInPlaces, type PostPlaces } from "./useCreatePostInPlaces";
import { EmojiPicker } from "@/components/global/EmojiPicker";
import { useAppDispatch } from "@/redux/hook";
import { useMediaQuery } from "react-responsive";
import { tribesApi } from "@/features/tribes/api";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import "react-datepicker/dist/react-datepicker.css";
import Image from "next/image";
import DatePicker from "react-datepicker";
import {
  Dialog,
  DialogContentBare,
  DialogTitle,
  FieldError,
  Button,
  Input,
  Label,
  Textarea,
} from "@lemonade/ui";
import { fieldClass, labelClass, textareaClass } from "@/lib/ui-classes";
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
  // Posts the same thing to several places at once (everyone and/or tribes), so there are no polls.
  places?: PostPlaces;
};

const CreateThreadModal: React.FC<CreateThreadInterface> = ({
  toggle,
  isOpen,
  tribe_id,
  tribe_slug,
  isPublic = false,
  places,
}) => {
  const isMobile = useMediaQuery({ query: "(max-width: 1023px)" });
  const dispatch = useAppDispatch();
  const createThreadMutation = useCreateThreadMutation(tribe_slug);
  const publicPostMutation = useCreatePublicPostMutation();
  const placesMutation = useCreatePostInPlaces();
  const topicRef = useRef<HTMLInputElement | null>(null);
  const thoughtsRef = useRef<HTMLTextAreaElement | null>(null);
  const lastField = useRef<"topic" | "thoughts">("thoughts");
  // One post in several places, or a single place.
  const isMulti = Boolean(places);
  const noPolls = isPublic || isMulti;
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
    getValues,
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

  const topicField = register("topic");
  const thoughtsField = register("thoughts");

  // Puts the emoji where the cursor was, in the topic or the post text.
  const insertEmoji = (emoji: string) => {
    const name = lastField.current;
    const el = name === "topic" ? topicRef.current : thoughtsRef.current;
    const current = getValues(name) ?? "";
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? start;
    setValue(name, current.slice(0, start) + emoji + current.slice(end), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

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
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files[]", file));

      if (formData.has("files[]")) {
        try {
          const result = await tribesApi.uploadMultiple(formData);
          const next = [...mediaFiles, ...result.images];
          setMediaFiles(next);
          setValue("media", next);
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
    const next = mediaFiles.filter((image) => image !== imageToRemove);
    setMediaFiles(next);
    setValue("media", next);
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
        const next = [...videoFiles, ...result.images];
        setVideoFiles(next);
        setValue("videos", next);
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
    const next = videoFiles.filter((video) => video !== videoToRemove);
    setVideoFiles(next);
    setValue("videos", next);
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
            message: apiMessage(isPublic || isMulti ? "Post shared" : "Thread created"),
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
            message: isPublic || isMulti ? "Error sharing post" : "Error creating thread",
            type: "error",
          }),
        );
      },
    };

    if (places) {
      placesMutation.mutate(
        { places, data },
        {
          ...callbacks,
          onSuccess: (result) => {
            callbacks.onSuccess();
            if (result.failed > 0) {
              dispatch(
                updateToastifyReducer({
                  show: true,
                  message: `Posted in ${result.posted}, but ${result.failed} did not go through.`,
                  type: "error",
                }),
              );
            }
          },
        },
      );
      return;
    }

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
        <DialogTitle className="sr-only">
          {isPublic || isMulti ? "Create post" : "Create thread"}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="laptop:h-full laptop:w-200 flex h-screen w-screen flex-col rounded-xl bg-white">
            <div className={`p-6`}>
              <div className="flex items-center justify-end gap-3">
                <div className="cursor-pointer" onClick={toggle}>
                  <CloseIcon />
                </div>
              </div>
              <div className="mt-2">
                <div className="grid gap-2">
                  <Label htmlFor="post-topic" className={labelClass}>
                    Topic (optional)
                  </Label>
                  <Input
                    id="post-topic"
                    type="text"
                    className={fieldClass}
                    {...topicField}
                    ref={(el) => {
                      topicField.ref(el);
                      topicRef.current = el;
                    }}
                    onFocus={() => {
                      lastField.current = "topic";
                    }}
                  />
                  <FieldError message={errors.topic?.message} />
                </div>
                <div className="mt-4 grid gap-2">
                  <Label htmlFor="post-thoughts" className={labelClass}>
                    Share your thoughts
                  </Label>
                  <Textarea
                    id="post-thoughts"
                    className={`${textareaClass} h-40 resize-none`}
                    {...thoughtsField}
                    ref={(el) => {
                      thoughtsField.ref(el);
                      thoughtsRef.current = el;
                    }}
                    onFocus={() => {
                      lastField.current = "thoughts";
                    }}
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

                      <Button
                        variant="brand"
                        className="w-25 py-2 hover:bg-indigo-600"
                        type="button"

                        onClick={addPollOption}
                      >
                        Add Option
                      </Button>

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
                      <Button
                        variant="brand"
                        className="w-25 py-2"
                        type="button"

                        disabled={!isPollReady}
                        onClick={() => setPollDone(true)}
                      >
                        Done
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {isMobile ? (
              <div className="bg-mid-grey fixed bottom-0 flex w-full items-center gap-6 rounded-br-xl rounded-bl-xl p-4">
                <ImageIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handleImageInput} />
                <VideoIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handleVideoInput} />
                {!noPolls && (
                  <PollIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handlePolls} />
                )}
                <button
                  type="button"
                  aria-label="Attach a file"
                  disabled={attachments.length >= 5}
                  onClick={() => attachmentInputRef.current?.click()}
                >
                  <Paperclip size={20} strokeWidth={1.5} color="#121419" />
                </button>
                <EmojiPicker onPick={insertEmoji} />
                <div className="ml-4 flex cursor-pointer">
                  <p>+ Add tags</p>
                </div>
                <div className="ml-auto">
                  <SubmitButton loading={isSubmitting} title="Post" isValid={isValid} />
                </div>
              </div>
            ) : (
              <div className="bg-mid-grey flex items-center gap-6 rounded-br-xl rounded-bl-xl p-4">
                <ImageIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handleImageInput} />
                <VideoIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handleVideoInput} />
                {!noPolls && (
                  <PollIcon className="h-5 w-5 shrink-0 cursor-pointer" onClick={handlePolls} />
                )}
                <button
                  type="button"
                  aria-label="Attach a file"
                  disabled={attachments.length >= 5}
                  onClick={() => attachmentInputRef.current?.click()}
                >
                  <Paperclip size={20} strokeWidth={1.5} color="#121419" />
                </button>
                <EmojiPicker onPick={insertEmoji} />
                <div className="ml-4 flex cursor-pointer">
                  <p>+ Add tags</p>
                </div>
                <div className="ml-auto">
                  <SubmitButton loading={isSubmitting} title="Post" isValid={isValid} />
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
