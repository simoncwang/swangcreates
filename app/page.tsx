import { ArrowUpRight } from "lucide-react";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import GalleryCard from "@/components/GalleryCard";
import { getAllGalleries } from "@/lib/galleryLoader";

const displayFont = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap" });
const featuredSlug = "hokkaido-pt1";
const leadPhotoSizes =
  "(min-width: 79rem) 49rem, (min-width: 64rem) calc((100vw - 5.5rem) * 2 / 3), calc(100vw - 3rem)";
const galleryPhotoSizes =
  "(min-width: 79rem) 37rem, (min-width: 40rem) calc((100vw - 5rem) / 2), calc(100vw - 3rem)";

export default function HomePage() {
  const galleries = getAllGalleries();
  const featuredGallery = galleries.find((gallery) => gallery.slug === featuredSlug);
  const featuredPhoto = featuredGallery?.photos.find((photo) => photo.file === "15.jpg");
  const otherGalleries = featuredPhoto ? galleries.filter((gallery) => gallery.slug !== featuredSlug) : galleries;
  const singleGallery = otherGalleries.length === 1;

  return (
    <div className="relative left-1/2 w-[min(76rem,calc(100vw-3rem))] -translate-x-1/2 space-y-16 py-6 sm:space-y-20 sm:py-10 lg:py-14">
      {featuredPhoto ? (
        <section aria-labelledby="featured-title">
          <Link
            href={`/galleries/${featuredSlug}`}
            className="group grid gap-7 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-10"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Japan · 2025</p>
              <h1
                id="featured-title"
                className={`${displayFont.className} mt-3 text-[clamp(4.5rem,7.2vw,7.5rem)] leading-[0.92]`}
              >
                Hokkaido
              </h1>
              <p className="mt-3 text-lg text-muted sm:text-xl">Furano &amp; Biei</p>
              <span className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-border underline-offset-8 group-hover:decoration-current lg:mt-8">
                View gallery <ArrowUpRight aria-hidden="true" className="size-4" />
              </span>
            </div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-sm bg-surface">
              <Image
                src={featuredPhoto.src}
                alt="Rows of colorful flowers below the Hokkaido mountains"
                {...(featuredPhoto.dimensions ?? { fill: true })}
                sizes={leadPhotoSizes}
                fetchPriority="high"
                loading="eager"
                className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
              />
            </div>
          </Link>
        </section>
      ) : (
        <h1 className={`${displayFont.className} text-6xl sm:text-7xl`}>Photography</h1>
      )}

      {otherGalleries.length > 0 && (
        <section className="border-t border-border pt-7 sm:pt-10" aria-labelledby="galleries-title">
          <h2 id="galleries-title" className={`${displayFont.className} text-4xl sm:text-5xl`}>
            {featuredPhoto ? "More galleries" : "Galleries"}
          </h2>
          <ul className={`mt-6 grid gap-8 sm:mt-8 ${singleGallery ? "max-w-2xl" : "sm:grid-cols-2"}`}>
            {otherGalleries.map((gallery) => (
              <li key={gallery.slug}>
                <GalleryCard
                  gallery={gallery}
                  sizes={singleGallery ? "min(42rem, calc(100vw - 3rem))" : galleryPhotoSizes}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
