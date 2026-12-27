import Link from "next/link";
import { BrandLogo } from "@/components/global/BrandLogo";
import { FallbackImage } from "@/components/global/FallbackImage";
import type { ProfilePreview } from "@/features/connect/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

/** A read-only profile for signed-out visitors, with a way to log in or sign up. */
export function GuestProfilePreview({ profile }: { profile: ProfilePreview }) {
  const loginHref = `${routes.LOGIN}?next=${encodeURIComponent(routes.CONNECT_PROFILE(profile.username || profile.id))}`;

  return (
    <main className="bg-light_grey min-h-screen">
      <header className="flex items-center justify-between bg-white p-2 px-4 sm:px-6">
        <BrandLogo width={96} height={42} className="h-10 w-auto object-contain" />
        <Link href={loginHref} className="text-body-s text-light-green font-semibold">
          Log in
        </Link>
      </header>

      <article className="mx-auto my-6 flex w-[calc(100%-2rem)] max-w-xl flex-col items-center gap-3 rounded-2xl bg-white p-4 text-center sm:p-6">
        <FallbackImage
          src={profile.avatar}
          fallbackSrc={images.AVATAR_4}
          alt=""
          width={96}
          height={96}
          className="h-24 w-24 rounded-full object-cover"
        />
        <div>
          <h1 className="text-title-r font-sans font-semibold break-words">
            {profile.fullname || profile.username || "Lemonade member"}
          </h1>
          {profile.username && <p className="text-text-grey text-body-s">@{profile.username}</p>}
        </div>
        {profile.bio && (
          <p className="text-body-l break-words whitespace-pre-line">{profile.bio}</p>
        )}
        <p className="text-text-grey text-body-s">
          {profile.followers_count} {profile.followers_count === 1 ? "follower" : "followers"}
        </p>

        <Link
          href={loginHref}
          className="bg-gradient-green mt-2 flex h-12 w-full items-center justify-center rounded-xl font-sans font-semibold text-white"
        >
          Log in to follow
        </Link>
        <Link
          href={routes.SIGNUP}
          className="text-body-s text-light-green text-center font-semibold"
        >
          New here? Sign up
        </Link>
      </article>
    </main>
  );
}
