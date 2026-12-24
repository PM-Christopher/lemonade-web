import Link from "next/link";
import { BrandLogo } from "@/components/global/BrandLogo";
import { FallbackImage } from "@/components/global/FallbackImage";
import type { PostPreview } from "@/features/posts/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

/** A read-only post for signed-out visitors, with a way to log in or sign up. */
export function GuestPostPreview({ post }: { post: PostPreview }) {
  const loginHref = `${routes.LOGIN}?next=${encodeURIComponent(routes.POST(post.slug))}`;

  return (
    <main className="bg-light_grey min-h-screen">
      <header className="flex items-center justify-between bg-white p-2 px-6">
        <BrandLogo width={96} height={42} className="h-10 w-auto object-contain" />
        <Link href={loginHref} className="text-body-s text-light-green font-semibold">
          Log in
        </Link>
      </header>

      <article className="mx-auto mt-6 flex w-full max-w-xl flex-col gap-3 rounded-2xl bg-white p-6">
        <div className="flex items-center gap-2">
          <FallbackImage
            src={post.author.avatar}
            fallbackSrc={images.AVATAR_4}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
          />
          <p className="text-body-s font-semibold">{post.author.username ?? "Lemonade member"}</p>
          {post.tribe && (
            <span className="bg-light-tint text-light-green text-meta ml-auto rounded-full px-2.5 py-1 font-semibold">
              {post.tribe.name}
            </span>
          )}
        </div>

        {post.topic && <h1 className="text-title-r font-sans font-semibold">{post.topic}</h1>}
        <p className="text-body-l whitespace-pre-line">{post.excerpt}</p>

        {post.image && (
          <FallbackImage
            src={post.image}
            fallbackSrc={images.PLACEHOLDER}
            alt=""
            width={576}
            height={576}
            className="h-auto max-h-125 w-full rounded-xl object-contain"
          />
        )}

        <Link
          href={loginHref}
          className="bg-gradient-green mt-2 flex h-12 w-full items-center justify-center rounded-xl font-sans font-semibold text-white"
        >
          Log in to see more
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
