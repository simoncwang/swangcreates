import { ArrowUpRight } from "lucide-react";
import { Barlow_Condensed, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import GalleryCard from "@/components/GalleryCard";
import JournalCover from "@/components/JournalCover";
import { getAllGalleries, getGalleryCover, getGalleryDateLabel } from "@/lib/galleryLoader";

const displayFont = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap" });
const coverFont = Barlow_Condensed({ subsets: ["latin"], weight: "800", display: "swap" });
const galleryPhotoSizes =
  "(min-width: 79rem) 37rem, (min-width: 40rem) calc((100vw - 5rem) / 2), calc(100vw - 3rem)";

export default function HomePage() {
  const galleries = getAllGalleries().sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? "") || a.title.localeCompare(b.title)
  );
  const featuredGallery = galleries.find((gallery) => gallery.photos.length > 0);
  const featuredPhoto = featuredGallery && getGalleryCover(featuredGallery);
  const featuredDate = featuredGallery && getGalleryDateLabel(featuredGallery);
  const featuredPhotoCount = featuredGallery?.photos.length ?? 0;
  const otherGalleries = galleries.filter((gallery) => gallery !== featuredGallery);
  const singleGallery = otherGalleries.length === 1;

  return (
    <div className="photo-journal relative left-1/2 w-[min(76rem,calc(100vw-3rem))] -translate-x-1/2 space-y-16 py-5 sm:space-y-20 sm:py-8 lg:py-10">
      {featuredGallery && featuredPhoto ? (
        <section aria-labelledby="featured-title">
          <Link
            href={`/galleries/${featuredGallery.slug}`}
            className="group block focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-t border-border sm:mb-4">
              <p className="font-mono text-xs tracking-[0.08em] text-muted uppercase">
                {featuredDate && !featuredGallery.title.includes(featuredDate) && `${featuredDate} · `}
                {featuredPhotoCount} {featuredPhotoCount === 1 ? "photograph" : "photographs"}
              </p>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-journal-ink group-hover:underline group-hover:underline-offset-4">
                View gallery <ArrowUpRight aria-hidden="true" className="size-4" />
              </span>
            </div>
            <JournalCover title={featuredGallery.title} photo={featuredPhoto} titleFont={coverFont.className} />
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
