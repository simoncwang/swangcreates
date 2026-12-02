import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coverFont, sectionFont } from "@/app/fonts";
import GalleryComponent from "@/components/Gallery";
import GalleryCard from "@/components/GalleryCard";
import { getAllGalleries, getGalleryDateLabel } from "@/lib/galleryLoader";

export async function generateStaticParams() {
  return getAllGalleries().map((g) => ({ slug: g.slug }));
}

export default async function GalleryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const galleries = getAllGalleries();
  const galleryIndex = galleries.findIndex((entry) => entry.slug === slug);
  const gallery = galleries[galleryIndex];

  if (!gallery) return notFound();

  const nextGallery = [...galleries.slice(galleryIndex + 1), ...galleries.slice(0, galleryIndex)]
    .find((entry) => entry.photos.length > 0);
  const photoCount = gallery.photos.length;
  const galleryDetails = [
    getGalleryDateLabel(gallery),
    `${photoCount} ${photoCount === 1 ? "photograph" : "photographs"}`,
  ].filter(Boolean).join(" · ");

  return (
    <section className="photo-journal space-y-5 py-3 sm:space-y-7 sm:py-5" aria-labelledby="gallery-title">
      <header>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 border-y border-border sm:mb-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-journal-ink hover:underline hover:underline-offset-4"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to galleries
          </Link>
          {gallery.youtube && (
            <a
              href={gallery.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-journal-ink hover:underline hover:underline-offset-4"
            >
              Watch trip video <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          )}
        </div>
        <p className="mb-2 font-mono text-xs tracking-[0.08em] text-muted uppercase">{galleryDetails}</p>
        <h1
          id="gallery-title"
          className={`${coverFont.className} text-[clamp(2rem,4.7vw,3.5rem)] leading-[0.9] tracking-[-0.015em] text-balance text-journal-ink wrap-anywhere uppercase`}
        >
          {gallery.title}
        </h1>
        {gallery.subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-muted">{gallery.subtitle}</p>
        )}
      </header>

      <GalleryComponent photos={gallery.photos} />

      {nextGallery && (
        <section className="mt-12 border-t border-border pt-6 sm:mt-16 sm:pt-8" aria-labelledby="next-gallery-title">
          <h2 id="next-gallery-title" className={`${sectionFont.className} text-3xl leading-none sm:text-4xl`}>
            Next gallery
          </h2>
          <div className="mt-5 max-w-lg">
            <GalleryCard gallery={nextGallery} sizes="min(32rem, calc(100vw - 3rem))" />
          </div>
        </section>
      )}
    </section>
  );
}
