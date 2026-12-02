import Image from "next/image";
import type { Gallery } from "@/lib/galleryLoader";

// Match the home grid's columns, gaps, and the card's two borders.
const coverSizes = [
  "(min-width: 64rem) calc((64rem - 6rem) / 3 - 2px)",
  "(min-width: 48rem) calc((100vw - 6rem) / 3 - 2px)",
  "(min-width: 40rem) calc((100vw - 4.5rem) / 2 - 2px)",
  "calc(100vw - 3rem - 2px)",
].join(", ");

export default function GalleryCard({ gallery }: { gallery: Gallery }) {
  const coverPhoto = gallery.photos.find((photo) => photo.file === gallery.cover) ?? gallery.photos[0];

  return (
    <div className="rounded-xl border border-border bg-surface text-foreground shadow-sm overflow-hidden hover:bg-surface-hover hover:shadow-md transition">
      {coverPhoto && (
        <div className="relative h-48">
          <Image
            src={coverPhoto.src}
            alt={coverPhoto.alt}
            {...(coverPhoto.dimensions ?? { fill: true })}
            sizes={coverSizes}
            className="object-cover w-full h-full"
          />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-lg font-semibold">{gallery.title}</h3>
      </div>
    </div>
  );
}
