"use client";
import React, { useEffect, useRef, useState } from "react";
import { EmojiPicker } from "@/components/global/EmojiPicker";
import { images } from "@/lib/images";
import { FallbackImage } from "@/components/global/FallbackImage";
import Image from "next/image";
import DotIcon from "@/images/icons/dot.svg";
import ImageIcon from "@/images/icons/imageIcon.svg";
import { ChatInterface, MessageInterface } from "@/interfaces/ChatInterface";
import SendIcon from "@/images/icons/sendIcon.svg";
import { useAppDispatch } from "@/redux/hook";
import { useQueryClient } from "@tanstack/react-query";
import { useEditChatMessageMutation, useSendChatMutation } from "@/features/connect/mutations";
import { appendIncomingChatMessage } from "@/features/connect/queries";
import { useSelector } from "react-redux";
import ChevronLeft from "@/images/icons/chevron-left.svg";
import { useMediaQuery } from "react-responsive";
import { formatSingleTime, getInitials } from "@/lib/helper";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { connectApi } from "@/features/connect/api";
import { Loader2 } from "lucide-react";
import type { RootState } from "@/redux/store";
import { ChatOptionsMenu } from "@/components/connect/ChatOptionsMenu";
import { ImageLightbox } from "@/components/connect/ImageLightbox";
import { errorMessage } from "@/lib/api-error";
import { MessageEditor } from "@/components/messages/MessageEditor";
import { useIsTyping, useTypingSignal } from "@/lib/typing";

// Tallest the message box grows before it scrolls.
const MAX_INPUT_HEIGHT = 160;

type OpenChatProps = {
  toggleModal: () => void;
  messages: MessageInterface[];
  chat: ChatInterface | null;
  user_id: string | undefined;
  toggleOpenedChat?: () => void;
  blocked?: { by_me: boolean; by_them: boolean };
};

const OpenedChat: React.FC<OpenChatProps> = ({
  toggleModal,
  chat,
  messages,
  user_id,
  toggleOpenedChat,
  blocked,
}) => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const sendChatMutation = useSendChatMutation();
  const editChatMutation = useEditChatMessageMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [text, setText] = useState<string>("");
  const [mediaFiles, setMediaFiles] = useState<string[]>([]);
  const { user: authUser } = useSelector((state: RootState) => state.auth);
  const isMobile = useMediaQuery({ query: "(max-width: 1023px)" });
  const userType = chat?.sender?.id !== user_id ? chat?.sender : chat?.receiver;
  const isTyping = useIsTyping(userType?.id);
  const notifyTyping = useTypingSignal(userType?.id, connectApi.sendTyping);
  const isBlocked = Boolean(blocked?.by_me || blocked?.by_them);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [mediaLoading, setMediaLoading] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const mobileTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const desktopTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Scroll to bottom when messages are updated
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Grow the input with its content, up to a cap, then scroll inside it.
  useEffect(() => {
    [mobileTextareaRef.current, desktopTextareaRef.current].forEach((el) => {
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`;
      el.style.overflowY = el.scrollHeight > MAX_INPUT_HEIGHT ? "auto" : "hidden";
    });
  }, [text, isMobile]);

  // Put the emoji at the cursor in whichever box is showing.
  const insertEmoji = (emoji: string) => {
    const el = isMobile ? mobileTextareaRef.current : desktopTextareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    setText(text.slice(0, start) + emoji + text.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const sendMessage = () => {
    if (!text.trim() && mediaFiles.length < 1) return; // Don't send empty messages
    if (!chat) return; // The receiver is unknown until the chat has loaded

    const receiver_id = user_id === chat.sender.id ? chat.receiver.id : chat.sender.id;
    setText("");
    sendChatMutation.mutate(
      { receiverId: receiver_id, message: text.trim(), media: mediaFiles },
      {
        onSuccess: (res) => {
          setMediaFiles([]);
          // Same shape/target as a Pusher-pushed message (both are the
          // raw OutgoingChatMessage), so this reuses the same append
          // logic rather than duplicating the viewer-relative mapping.
          if (authUser) appendIncomingChatMessage(queryClient, authUser.id, res.new_message);
        },
      },
    );
  };

  const saveEdit = (message: MessageInterface, next: string) => {
    if (!userType?.id) return;
    editChatMutation.mutate(
      { id: message.id, message: next, otherPartyId: userType.id },
      {
        onSuccess: () => setEditingId(null),
        onError: (error) =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(error, "Couldn't edit your message."),
              type: "error",
            }),
          ),
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !mediaLoading) {
      if (e.shiftKey) {
        // Shift+Enter: Allow new line (default behavior)
        return;
      } else {
        // Enter: Send message
        e.preventDefault();
        sendMessage();
      }
    }
  };

  const handleMediaInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    setMediaLoading(true);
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
          const result = await connectApi.uploadMultiple(formData);
          setMediaLoading(false);
          setMediaFiles((prev) => [...prev, ...result.images]);
        } catch (err) {
          setMediaLoading(false);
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

  return (
    <div className="laptop:w-140 laptop:rounded-br-2xl laptop:rounded-tr-2xl flex h-162 w-screen flex-col bg-white">
      {/* Header */}
      <div className="bg-grey-20 laptop:rounded-tr-2xl flex h-12 w-full items-center justify-between px-2 py-3 text-white">
        <div className="flex items-center gap-2 px-4">
          <ChevronLeft className="laptop:hidden flex cursor-pointer" onClick={toggleOpenedChat} />
          {userType?.avatar ? (
            <FallbackImage
              src={userType?.avatar}
              fallbackSrc={images.AVATAR_4}
              alt="avatar"
              width={24}
              height={24}
              className="border-grey-90 h-6 w-6 rounded-lg border"
            />
          ) : (
            <div className="bg-gradient-green flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#3B4152] text-sm font-medium text-white transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:border-green-400 group-hover:bg-gradient-to-r group-hover:from-green-500 group-hover:to-emerald-600 group-hover:shadow-[0_0_10px_rgba(34,197,94,0.4)]">
              <p className="font-ruso text-body-xl">{getInitials(userType?.username)}</p>
            </div>
          )}
          <p className="text-black-light text-body-s font-semibold">{userType?.username}</p>
          <DotIcon className="w-1" />
          <p className="text-text-grey text-body-s font-semibold">L{userType?.lemon_id}</p>
        </div>
        <ChatOptionsMenu
          receiverId={userType?.id}
          isBlockedByMe={Boolean(blocked?.by_me)}
          onViewDetails={toggleModal}
          onChatEnded={() => toggleOpenedChat?.()}
        />
      </div>

      {/* Messages */}
      <div className="flex flex-1 flex-col-reverse overflow-y-auto bg-white p-4">
        <div className="hide-scrollbar flex w-full flex-col gap-3 overflow-y-auto">
          {messages.map((message: MessageInterface, index: number) => (
            <div
              className={`max-w-[85%] rounded-xl p-2 ${
                message?.sender
                  ? "bg-light-green-10 ml-auto text-right"
                  : "bg-grey-20 mr-auto text-left"
              }`}
              key={index}
            >
              {editingId === message.id ? (
                <MessageEditor
                  initial={message.message}
                  maxLength={5000}
                  saving={editChatMutation.isPending}
                  onSave={(next) => saveEdit(message, next)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <p className="text-body-s font-normal whitespace-pre-wrap">{message?.message}</p>
              )}
              {message?.media && message?.media.length > 0 && (
                <div className="mt-1 flex flex-wrap justify-end gap-1">
                  {message.media.map((mediaUrl) => (
                    <button
                      key={mediaUrl}
                      type="button"
                      onClick={() => setPreviewImage(mediaUrl)}
                      aria-label="View image"
                      className="cursor-zoom-in"
                    >
                      <Image
                        src={mediaUrl}
                        alt="media-file"
                        className="h-36 w-36 rounded-lg object-cover"
                        width={144}
                        height={144}
                      />
                    </button>
                  ))}
                </div>
              )}
              <p className="text-text-grey text-meta leading-normal">
                {message?.edited_at && <span>edited · </span>}
                {formatSingleTime(message?.created_at)}
                {message?.sender && message?.message && !isBlocked && editingId !== message.id && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setEditingId(message.id)}
                    >
                      Edit
                    </button>
                  </>
                )}
              </p>
            </div>
          ))}
          {isTyping && (
            <p className="text-text-grey text-meta italic" role="status">
              {userType?.username} is typing...
            </p>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Mobile Input */}
      {!isBlocked && isMobile && (
        <div className="bg-light_grey w-full p-4 px-3.25 text-white">
          <div className="flex w-full items-center gap-2">
            <div className="bg-light_grey flex w-full flex-col justify-between gap-3 rounded-2xl border p-2 px-3">
              <div className={"flex items-center"}>
                <div className="w-full">
                  <textarea
                    ref={mobileTextareaRef}
                    className="bg-light_grey text-black-light text-body-s mt-1 min-h-5 w-full resize-none overflow-hidden rounded-xl border-0 px-2.5 focus:border-transparent focus:ring-0 focus:outline-none"
                    placeholder="Reply..."
                    onChange={(e) => {
                      setText(e.target.value);
                      if (e.target.value.trim()) notifyTyping();
                    }}
                    onKeyDown={handleKeyDown}
                    value={text}
                    rows={1}
                  />
                </div>
                {text.trim() && (
                  <div className="flex-shrink-0">
                    {mediaLoading ? (
                      <Loader2 className="text-light-green-90 h-5 w-5 animate-spin" />
                    ) : (
                      <SendIcon className="h-4.75 w-5 cursor-pointer" onClick={sendMessage} />
                    )}
                  </div>
                )}
              </div>
              {mediaFiles?.length > 0 && (
                <div className={"flex flex-wrap gap-4"}>
                  {mediaFiles?.slice(0, 2)?.map((mediaFile, index) => (
                    <div
                      key={index}
                      className="group relative h-36 w-36 overflow-hidden rounded-2xl"
                    >
                      <Image
                        alt="media_file"
                        src={mediaFile}
                        width={144}
                        height={144}
                        className="h-full w-full object-cover transition-all duration-200 group-hover:blur-sm"
                      />
                      <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          className="rounded-md bg-red-600 px-2 py-1 font-sans text-sm text-white"
                          onClick={() => removeImage(mediaFile)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  {mediaFiles.length > 2 && (
                    <div className="group relative h-36 w-36 overflow-hidden rounded-2xl">
                      <Image
                        alt="media_file"
                        src={mediaFiles[2]}
                        width={144}
                        height={144}
                        className="h-full w-full object-cover blur-sm brightness-75 filter"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-title-r leading-normal font-semibold text-white">
                          +{mediaFiles.length - 2}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <EmojiPicker onPick={insertEmoji} />
            <ImageIcon className="w-5 flex-shrink-0 cursor-pointer" onClick={handleMediaInput} />
          </div>
        </div>
      )}

      {isBlocked && (
        <div className="bg-light_grey text-text-grey text-body-s w-full p-4 text-center">
          {blocked?.by_me
            ? "You blocked this user. Unblock them from the menu to send messages."
            : "You can no longer reply to this conversation."}
        </div>
      )}

      {/* Desktop Input */}
      {!isBlocked && (
        <div className="bg-light_grey laptop:flex hidden w-full p-4 px-3.25 text-white">
          <div className="flex w-full items-center gap-2">
            <div className="bg-light_grey flex w-full flex-col justify-between gap-3 rounded-2xl border p-2 px-3">
              <div className={"flex items-center"}>
                <div className="w-full">
                  <textarea
                    ref={desktopTextareaRef}
                    className="bg-light_grey text-black-light text-body-s mt-1 min-h-5 w-full resize-none overflow-hidden rounded-xl border-0 px-2.5 focus:border-transparent focus:ring-0 focus:outline-none"
                    placeholder="Reply..."
                    onChange={(e) => {
                      setText(e.target.value);
                      if (e.target.value.trim()) notifyTyping();
                    }}
                    onKeyDown={handleKeyDown}
                    value={text}
                    rows={1}
                  />
                </div>
                {(text.trim() || mediaFiles.length > 0) && (
                  <div className="flex-shrink-0">
                    {mediaLoading ? (
                      <Loader2 className="text-light-green-90 h-5 w-5 animate-spin" />
                    ) : (
                      <SendIcon className="h-4.75 w-5 cursor-pointer" onClick={sendMessage} />
                    )}
                  </div>
                )}
              </div>
              {mediaFiles?.length > 0 && (
                <div className={"flex flex-wrap gap-4"}>
                  {mediaFiles?.slice(0, 2)?.map((mediaFile, index) => (
                    <div
                      key={index}
                      className="group relative h-36 w-36 overflow-hidden rounded-2xl"
                    >
                      <Image
                        alt="media_file"
                        src={mediaFile}
                        width={144}
                        height={144}
                        className="h-full w-full object-cover transition-all duration-200 group-hover:blur-sm"
                      />
                      <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          className="rounded-md bg-red-600 px-2 py-1 font-sans text-sm text-white"
                          onClick={() => removeImage(mediaFile)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  {mediaFiles.length > 2 && (
                    <div className="group relative h-36 w-36 overflow-hidden rounded-2xl">
                      <Image
                        alt="media_file"
                        src={mediaFiles[2]}
                        width={144}
                        height={144}
                        className="h-full w-full object-cover blur-sm brightness-75 filter"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-title-r leading-normal font-semibold text-white">
                          +{mediaFiles.length - 2}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <EmojiPicker onPick={insertEmoji} />
            <ImageIcon className="w-5 flex-shrink-0 cursor-pointer" onClick={handleMediaInput} />
          </div>
        </div>
      )}
      <input
        type="file"
        multiple={true}
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <ImageLightbox
        src={previewImage}
        images={messages.flatMap((message) => message.media ?? [])}
        onChange={setPreviewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
};

export default OpenedChat;
