import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coverFont } from "@/app/fonts";
import GalleryComponent from "@/components/Gallery";
import { getAllGalleries, getGallery, getGalleryDateLabel } from "@/lib/galleryLoader";

export async function generateStaticParams() {
  return getAllGalleries().map((g) => ({ slug: g.slug }));
}

export default async function GalleryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gallery = getGallery(slug);

  if (!gallery) return notFound();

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
    </section>
  );
}
