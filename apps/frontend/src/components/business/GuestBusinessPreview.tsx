import Link from "next/link";
import { BrandLogo } from "@/components/global/BrandLogo";
import { FallbackImage } from "@/components/global/FallbackImage";
import type { BusinessPreview } from "@/features/business/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

/** A read-only business for signed-out visitors, with a way to log in or sign up. */
export function GuestBusinessPreview({ business }: { business: BusinessPreview }) {
  const loginHref = `${routes.LOGIN}?next=${encodeURIComponent(routes.BUSINESS_DETAIL(business.id))}`;
  const place = [business.city, business.country].filter(Boolean).join(", ");

  return (
    <main className="bg-light_grey min-h-screen">
      <header className="flex items-center justify-between bg-white p-2 px-4 sm:px-6">
        <BrandLogo width={96} height={42} className="h-10 w-auto object-contain" />
        <Link href={loginHref} className="text-body-s text-light-green font-semibold">
          Log in
        </Link>
      </header>

      <article className="mx-auto my-6 flex w-[calc(100%-2rem)] max-w-xl flex-col gap-3 rounded-2xl bg-white p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <FallbackImage
            src={business.image}
            fallbackSrc={images.BUSINESS_JOB_LOGO}
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 rounded-2xl object-cover"
          />
          <div className="min-w-0">
            <h1 className="text-title-r font-sans font-semibold break-words">{business.name}</h1>
            {place && <p className="text-text-grey text-body-s">{place}</p>}
          </div>
        </div>

        {business.categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {business.categories.map((category) => (
              <span
                key={category}
                className="bg-light-tint text-light-green text-meta rounded-full px-2.5 py-1 font-semibold"
              >
                {category}
              </span>
            ))}
          </div>
        )}

        {business.excerpt && (
          <p className="text-body-l break-words whitespace-pre-line">{business.excerpt}</p>
        )}

        {business.services.length > 0 && (
          <p className="text-text-grey text-body-s">Services: {business.services.join(", ")}</p>
        )}

        <Link
          href={loginHref}
          className="bg-gradient-green mt-2 flex h-12 w-full items-center justify-center rounded-xl font-sans font-semibold text-white"
        >
          Log in to get in touch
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
