import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getGalleryCover, getGalleryDateLabel, type Gallery } from "@/lib/galleryLoader";

export default function GalleryCard({ gallery, sizes }: { gallery: Gallery; sizes: string }) {
  const coverPhoto = getGalleryCover(gallery);
  const photoCount = gallery.photos.length;
  const details = [getGalleryDateLabel(gallery), `${photoCount} ${photoCount === 1 ? "photo" : "photos"}`]
    .filter(Boolean).join(" · ");

  return (
    <Link
      href={`/galleries/${gallery.slug}`}
      className="group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
    >
      {coverPhoto && (
        <div className="relative aspect-[3/2] overflow-hidden bg-surface">
          <Image
            src={coverPhoto.src}
            alt={coverPhoto.alt}
            {...(coverPhoto.dimensions ?? { fill: true })}
            sizes={sizes}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
          />
        </div>
      )}
      <div className="flex items-start justify-between gap-4 border-b border-border py-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">
            {gallery.title}
          </h3>
          <p className="mt-1.5 font-mono text-xs tracking-[0.04em] text-muted uppercase">{details}</p>
        </div>
        <ArrowUpRight aria-hidden="true" className="journal-link-arrow mt-1 size-5 shrink-0 text-muted group-hover:text-foreground" />
      </div>
    </Link>
  );
}
