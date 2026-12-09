import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import React from "react";
import CloseIcon from "@/images/icons/close.svg";
import { Button, Dialog, DialogContentBare, DialogTitle } from "@lemonade/ui";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui-classes";
import { useProfileQuery } from "@/features/connect/queries";
import { useFollowMutation } from "@/features/connect/mutations";
import { SocialLinks } from "@/components/global/SocialLinks";
import { formatString } from "@/lib/helper";

interface ConnectUserInfo {
  receiver?: {
    id?: string;
    avatar?: string;
    username?: string;
    lemon_id?: string;
    industry?: string | null;
    bio?: string | null;
    socials?: Array<{ name?: string; value?: string }>;
  };
}

type UserInfoInterface = {
  toggle: () => void;
  isOpen: boolean;
  userInfo: ConnectUserInfo | null;
};

// Follow or unfollow the person in this chat.
function FollowButton({ userId }: { userId: string }) {
  const { data } = useProfileQuery(userId);
  const follow = useFollowMutation(userId);
  const profile = data?.profile;
  if (!profile || profile.is_me) return null;

  return (
    <Button
      className={`mt-4 ${profile.is_following ? secondaryButtonClass : primaryButtonClass}`}
      variant={profile.is_following ? "outline" : "default"}
      disabled={follow.isPending}
      onClick={() => follow.mutate(!profile.is_following)}
    >
      {profile.is_following ? "Unfollow" : "Follow"}
    </Button>
  );
}

const UserInfoModal: React.FC<UserInfoInterface> = ({ toggle, isOpen, userInfo }) => {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) toggle();
      }}
    >
      <DialogContentBare className="w-fit max-w-none gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">{"User Info"}</DialogTitle>
        <div className="laptop:h-auto laptop:max-h-[90vh] laptop:w-120 laptop:rounded-lg h-screen w-screen overflow-y-auto rounded-none bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="cursor-pointer" onClick={toggle}>
                <CloseIcon className="w-2.75" />
              </div>
              <p className="text-body-l font-semibold">User Info</p>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex flex-col items-center justify-center">
              <FallbackImage
                src={userInfo?.receiver?.avatar}
                fallbackSrc={images.PLACEHOLDER}
                alt="check in"
                width={64}
                height={64}
                className="border-grey-90 h-16 w-16 rounded-3xl border"
              />
              <p className="text-body-xl mt-4 font-semibold">{userInfo?.receiver?.username}</p>
              <p className="font-semi-normal text-light-black text-body-s">
                Lemon {userInfo?.receiver?.lemon_id} (L
                {userInfo?.receiver?.lemon_id})
              </p>
              <div className="bg-light-green-10 mt-4 rounded-lg p-1 px-2">
                <p className="font-semi-normal text-mid-green text-meta leading-normal">
                  Connected
                </p>
              </div>
              {isOpen && userInfo?.receiver?.id && <FollowButton userId={userInfo.receiver.id} />}
              <p className="text-light-black text-body-s mt-6 max-w-104 text-center font-normal">
                {userInfo?.receiver?.bio}
              </p>
              <p className="text-text-grey text-meta mt-6 leading-normal font-normal">
                {formatString(userInfo?.receiver?.industry ?? undefined)}
              </p>
              <div className="mt-6">
                <SocialLinks socials={userInfo?.receiver?.socials} />
              </div>
            </div>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
};

export default UserInfoModal;
