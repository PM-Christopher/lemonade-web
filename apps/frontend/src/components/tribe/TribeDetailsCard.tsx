import { images } from "@/lib/images";
import { FallbackImage } from "@/components/global/FallbackImage";
import React, { useState } from "react";
import DotIcon from "@/images/icons/dot.svg";
import ShareIcon from "@/images/icons/share.svg";
import AddUserIcon from "@/images/icons/addUserIcon.svg";
import { Button } from "@lemonade/ui";
import EditIcon from "@/images/icons/edit.svg";
import DeleteIcon from "@/images/icons/delete.svg";
import SearchIcon from "@/images/icons/search.svg";
import { TribeInterface, TribeMemberInterface } from "@/interfaces/TribeInterface";
import type { Thread } from "@/interfaces/TribeInterface";
import { formatLongDate } from "@/lib/dateTimeFormatter";
import { formatNairaWhole } from "@/lib/formatNumber";
import { getInitials } from "@/lib/helper";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { TribeDetailsSkeleton } from "@/components/Skeletons";

type TribeDetailsInterface = {
  toggle: () => void;
  toggleJoin: () => void;
  tribe: TribeInterface | null;
  share: (tribe: TribeInterface | null) => void;
  toggleAddMember: () => void;
  threads: Thread[];
  loading: boolean;
  togglePrivate: () => void;
  isUpdatingPrivacy: boolean;
  // Owner removes a member from the list.
  onRemoveMember?: (member: { userId: string; username: string }) => void;
  // Owner makes a member an admin, or takes it back.
  onSetRole?: (member: { userId: string; username: string; role: "admin" | "member" }) => void;
  // Owner starts deleting the tribe.
  onDeleteTribe?: () => void;
  // Mobile sheet only: jump to the thread search.
  onSearch?: () => void;
  className?: string;
};

const DESCRIPTION_PREVIEW_LENGTH = 100;
const TribeDetailsCard: React.FC<TribeDetailsInterface> = ({
  toggle,
  tribe,
  share,
  toggleAddMember,
  toggleJoin,
  threads,
  loading: tribeLoading,
  togglePrivate,
  isUpdatingPrivacy,
  onRemoveMember,
  onSetRole,
  onDeleteTribe,
  onSearch,
  className = "laptop:w-124",
}) => {
  const members = tribe?.member_list ?? [];
  const [showFullDescription, setShowFullDescription] = useState(false);
  const description = tribe?.description ?? "";
  const isLongDescription = description.length > DESCRIPTION_PREVIEW_LENGTH;

  return (
    <>
      {tribeLoading ? (
        <TribeDetailsSkeleton />
      ) : (
        <div
          className={`flex h-fit w-full flex-col gap-2 rounded-xl bg-white p-4 py-4 ${className}`}
        >
          <div>
            <p className="text-body-l font-sans font-semibold">Tribe details</p>
          </div>
          <div className="mt-10 flex justify-center">
            <div className="h-24 w-24 overflow-hidden rounded-3xl border-2">
              <FallbackImage
                src={tribe?.image}
                fallbackSrc={images.DEFAULT_TRIBE}
                alt="tribe"
                width={96}
                height={96}
                className="h-full w-full object-fill"
              />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <p className="text-body-l font-sans font-semibold">{tribe?.tribe_name}</p>

            <i className="font-semi-normal text-text-grey text-label mt-1 font-sans">
              {tribe?.category}
            </i>

            <div className="mt-1 flex items-center justify-center gap-1">
              <p className="text-text-grey text-meta font-sans leading-normal font-normal">
                {tribe?.members} members
              </p>

              <DotIcon className="h-0.75 w-0.75" />

              <p className="text-text-grey text-meta font-sans leading-normal font-normal">
                {threads.length} threads
              </p>
            </div>

            <div className="flex w-77.75 flex-col items-center">
              <>
                <p className="text-light-black text-body-s my-4 text-center font-sans font-normal">
                  {isLongDescription && !showFullDescription
                    ? `${description.slice(0, DESCRIPTION_PREVIEW_LENGTH).trimEnd()}...`
                    : description}
                  {isLongDescription && (
                    <button
                      type="button"
                      className="text-light-green ml-1 font-semibold"
                      onClick={() => setShowFullDescription(!showFullDescription)}
                    >
                      {showFullDescription ? "See less" : "See more"}
                    </button>
                  )}
                </p>
                <p className="text-text-grey text-meta my-2 font-sans leading-normal font-normal">
                  Created by{" "}
                  <span className="font-semibold">{tribe?.owner ? "You" : tribe?.created_by}</span>{" "}
                  on {formatLongDate(tribe?.created_at)}
                </p>
              </>
            </div>

            <div className="flex gap-4">
              {onSearch && (
                <button
                  type="button"
                  className="flex cursor-pointer flex-col items-center"
                  onClick={onSearch}
                >
                  <div className="bg-light_grey flex flex-col items-center rounded-2xl p-6">
                    <SearchIcon />
                  </div>
                  <p className="font-semi-normal text-black-light text-body-s font-sans">Search</p>
                </button>
              )}
              <div
                className="flex cursor-pointer flex-col items-center"
                onClick={() => share(tribe)}
              >
                <div className="bg-light_grey flex flex-col items-center rounded-2xl p-6">
                  <ShareIcon />
                </div>
                <p className="font-semi-normal text-black-light text-body-s font-sans">Share</p>
              </div>

              {(tribe?.owner || tribe?.can_manage) && (
                <div
                  className="flex cursor-pointer flex-col items-center"
                  onClick={toggleAddMember}
                >
                  <div className="bg-light_grey flex flex-col items-center rounded-2xl p-6">
                    <AddUserIcon />
                  </div>
                  <p className="font-semi-normal text-black-light text-body-s font-sans">
                    Add member
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="my-2 flex justify-center">
            {tribe?.has_joined || tribe?.owner ? (
              <Button variant="brand" className="h-15 rounded-full p-3.5 px-6" onClick={toggle}>
                <div className="flex items-center justify-center gap-1">
                  <EditIcon />
                  <p className="font-semi-normal text-field font-sans">Create thread</p>
                </div>
              </Button>
            ) : (
              <Button
                variant="brand"
                className="h-15 rounded-full p-3.5 px-6"
                onClick={toggleJoin}
                disabled={tribe?.join_requested}
              >
                <div className="flex justify-center gap-1">
                  <p className="font-semi-normal text-field font-sans">
                    {tribe?.join_requested
                      ? "Request sent"
                      : tribe?.requires_approval
                        ? "Request to join"
                        : "Join tribe"}
                  </p>
                </div>
              </Button>
            )}
          </div>
          {tribe?.owner && (
            <div className="my-4 flex items-center justify-between">
              <div className="flex flex-col">
                <p className="font-semi-normal text-black-light text-body-l font-sans">
                  Private Tribe
                </p>
                <p className="text-text-grey text-meta font-sans font-normal">
                  Available to only added members.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(tribe.private)}
                aria-label="Private tribe"
                disabled={isUpdatingPrivacy}
                onClick={togglePrivate}
                className={`relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
                  tribe.private ? "bg-light-green" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    tribe.private ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          )}
          {tribe?.monetized ? (
            <div className="my-4 flex items-center justify-between">
              <div className="flex flex-col">
                <p className="font-semi-normal text-black-light text-body-l font-sans">
                  Monetized Tribe
                </p>
                <p className="text-text-grey text-meta font-sans font-normal">
                  Only paid users are allowed.
                </p>
              </div>
              <div>
                <p className="font-semi-normal text-light-black text-body-s font-sans">
                  {formatNairaWhole(tribe?.membership_fee)}
                </p>
              </div>
            </div>
          ) : (
            <></>
          )}
          <div className="bg-light_grey flex flex-col rounded-xl p-3">
            <p className="font-semi-normal text-text-grey text-body-s font-sans">Members</p>
            <div className="mt-4 max-h-64 overflow-y-auto pr-1">
              {members?.length > 0 ? (
                tribe?.member_list.map((member: TribeMemberInterface, index: number) => (
                  <React.Fragment key={index}>
                    <div className="flex items-center justify-between py-1">
                      <Link
                        href={member?.user?.id ? routes.CONNECT_PROFILE(member.user.id) : "#"}
                        aria-label={`View ${member?.user?.username}'s profile`}
                        className="flex min-w-0 items-center gap-2"
                      >
                        <div className="text-meta flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gray-200 leading-normal font-semibold text-gray-700">
                          {member?.user?.avatar ? (
                            <FallbackImage
                              src={member.user.avatar}
                              fallbackSrc={images.AVATAR_4}
                              alt="avatar"
                              width={20}
                              height={20}
                              className="h-5 w-5 object-cover"
                            />
                          ) : (
                            getInitials(member?.user?.fullname)
                          )}
                        </div>
                        <p className="font-semi-normal text-black-light text-body-s truncate font-sans">
                          {member?.user?.username}
                        </p>
                        {member?.role === "admin" && (
                          <span className="bg-light-green-10 text-light-green text-meta rounded-full px-2 py-0.5 font-semibold">
                            Admin
                          </span>
                        )}
                      </Link>
                      <div className="flex shrink-0 items-center gap-3">
                        {tribe?.owner && onSetRole && member?.user?.id && (
                          <button
                            type="button"
                            className="text-light-green text-meta cursor-pointer font-semibold"
                            onClick={() =>
                              onSetRole({
                                userId: member.user.id,
                                username: member.user.username,
                                role: member.role === "admin" ? "member" : "admin",
                              })
                            }
                          >
                            {member.role === "admin" ? "Remove admin" : "Make admin"}
                          </button>
                        )}
                        {(tribe?.owner || (tribe?.can_manage && member?.role !== "admin")) &&
                          onRemoveMember &&
                          member?.user?.id && (
                            <button
                              type="button"
                              aria-label={`Remove ${member.user.username}`}
                              className="cursor-pointer"
                              onClick={() =>
                                onRemoveMember({
                                  userId: member.user.id,
                                  username: member.user.username,
                                })
                              }
                            >
                              <DeleteIcon />
                            </button>
                          )}
                      </div>
                    </div>
                    <div className="my-2 border-t"></div>
                  </React.Fragment>
                ))
              ) : (
                <p className={"text-text-grey text-body-s font-normal"}>No members yet.</p>
              )}
            </div>
          </div>
          {tribe?.owner && onDeleteTribe && (
            <div className="mt-4 flex flex-col gap-2">
              {tribe.deletion_request?.status === "pending" ? (
                <p className="bg-light_grey text-body-s rounded-xl p-3 font-sans">
                  Your request to delete this tribe is waiting for admin approval.
                </p>
              ) : (
                <>
                  {tribe.deletion_request?.status === "rejected" && (
                    <p className="bg-light_grey text-body-s rounded-xl p-3 font-sans">
                      Your last deletion request was declined
                      {tribe.deletion_request.decision_reason
                        ? `: ${tribe.deletion_request.decision_reason}`
                        : "."}
                    </p>
                  )}
                  <button
                    type="button"
                    className="text-red-1 text-body-s w-fit cursor-pointer font-sans font-medium"
                    onClick={onDeleteTribe}
                  >
                    Delete tribe
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default TribeDetailsCard;
