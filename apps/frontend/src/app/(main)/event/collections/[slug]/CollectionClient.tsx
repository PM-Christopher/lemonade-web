"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import { Heart, MapPin, Share2 } from "lucide-react";
import { Button } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { FallbackImage } from "@/components/global/FallbackImage";
import { useCollectionQuery, useEventsQuery } from "@/features/events/queries";
import { useToggleCollectionSaveMutation } from "@/features/events/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatLongDate } from "@/lib/dateTimeFormatter";
import { collectionBySlug, priceLabel } from "@/lib/event-discovery";

export default function CollectionClient({ slug }: { slug: string }) {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useEventsQuery({ all: true });
  const collection = useMemo(() => collectionBySlug(data, slug), [data, slug]);
  const { data: saves } = useCollectionQuery(slug);
  const toggleSave = useToggleCollectionSaveMutation(slug);
  const saved = Boolean(saves?.saved);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: collection?.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      dispatch(updateToastifyReducer({ show: true, message: "Link copied", type: "success" }));
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch(
        updateToastifyReducer({ show: true, message: "Could not copy the link", type: "error" }),
      );
    }
  };

  return (
    <MainLayout>
      <div className="laptop:px-16 mx-auto max-w-5xl px-4 pt-6 pb-16">
        {isLoading ? (
          <p className="text-text-grey text-body-s py-20 text-center">Loading…</p>
        ) : !collection ? (
          <div className="rounded-2xl bg-white py-20 text-center">
            <p className="text-body-l font-semibold">We could not find that collection</p>
            <div className="mt-4">
              <Button asChild variant="brand" size="xl" className="px-8">
                <Link href={routes.EVENT_DISCOVER}>Back to discover</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <section className="bg-light-green-10 laptop:flex-row laptop:items-center laptop:p-10 flex flex-col gap-6 rounded-3xl p-5">
              <div className="bg-gradient-green relative mx-auto aspect-square w-full max-w-56 shrink-0 overflow-hidden rounded-3xl shadow-md">
                <FallbackImage
                  src={collection.events[0]?.event_image}
                  fallbackSrc={images.DEFAULT_EVENT}
                  alt=""
                  fill
                  sizes="224px"
                  className="object-cover opacity-60"
                />
              </div>
              <div className="min-w-0">
                <p className="text-light-green text-meta font-semibold tracking-widest uppercase">
                  Curated collection
                </p>
                <h1 className="laptop:text-4xl mt-2 font-sans text-3xl leading-tight font-semibold">
                  {collection.title}
                </h1>
                <p className="text-text-grey text-body-l mt-3 max-w-lg">{collection.blurb}</p>
                <p className="text-text-grey text-body-s mt-3">
                  <span className="font-semibold text-black">By The Lemonade Network</span> ·{" "}
                  {collection.events.length} {collection.events.length === 1 ? "event" : "events"}
                  {saves ? ` · ${saves.saves} ${saves.saves === 1 ? "save" : "saves"}` : ""}
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <Button asChild variant="brand" size="xl" className="px-6">
                    <a href="#collection-events">Get tickets</a>
                  </Button>
                  <button
                    type="button"
                    aria-label={saved ? "Remove from saved" : "Save this collection"}
                    aria-pressed={saved}
                    disabled={toggleSave.isPending}
                    onClick={() => toggleSave.mutate()}
                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-white shadow-sm"
                  >
                    <Heart className={`h-5 w-5 ${saved ? "fill-green-400 text-green-400" : ""}`} />
                  </button>
                  <button
                    type="button"
                    aria-label="Share"
                    onClick={share}
                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-white shadow-sm"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </section>

            <ol id="collection-events" className="mt-8 flex scroll-mt-24 flex-col gap-3">
              {collection.events.map((event, index) => (
                <li key={event.id}>
                  <Link
                    href={routes.EVENT_DETAIL(event.id)}
                    className="laptop:gap-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <span className="text-text-grey laptop:w-6 w-4 shrink-0 text-center font-sans text-lg font-semibold">
                      {index + 1}
                    </span>
                    <FallbackImage
                      src={event.event_image}
                      fallbackSrc={images.DEFAULT_EVENT}
                      alt=""
                      width={96}
                      height={120}
                      className="h-24 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-l laptop:truncate line-clamp-2 font-sans font-semibold">
                        {event.event_name}
                      </p>
                      <p className="text-text-grey text-body-s mt-1 truncate">
                        {formatLongDate(event.start_date)}
                      </p>
                      <p className="text-text-grey text-meta mt-1 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {event.location}
                      </p>
                      <p className="text-light-green text-body-s laptop:hidden mt-1 font-semibold">
                        {priceLabel(event)}
                      </p>
                    </div>
                    <p className="text-light-green text-body-s laptop:block hidden shrink-0 font-semibold">
                      {priceLabel(event)}
                    </p>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </MainLayout>
  );
}
