"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Photo } from "@/lib/galleryLoader";

type CoverStyle = CSSProperties & {
  "--cover-image": string;
  "--cover-image-ratio": number;
};

export default function JournalCover({ title, photo, titleFont }: { title: string; photo: Photo; titleFont: string }) {
  const [imageStyle, setImageStyle] = useState<CoverStyle>();
  const imageRef = useRef<HTMLImageElement>(null);

  // A cached image can finish before hydration attaches onLoad, so the load event is
  // missed and the ink style is never applied. Check the element once mounted.
  useEffect(() => {
    const image = imageRef.current;
    if (!imageStyle && image?.complete && image.naturalWidth && image.naturalHeight) {
      setImageStyle({
        "--cover-image": `url(${JSON.stringify(image.currentSrc)})`,
        "--cover-image-ratio": image.naturalWidth / image.naturalHeight,
      });
    }
  }, [imageStyle]);

  const setCoverImage = ({ currentSrc, naturalWidth, naturalHeight }: HTMLImageElement) => {
    if (naturalWidth && naturalHeight) {
      setImageStyle({
        "--cover-image": `url(${JSON.stringify(currentSrc)})`,
        "--cover-image-ratio": naturalWidth / naturalHeight,
      });
    }
  };

  return (
    <div className="journal-cover" data-photo-ink={imageStyle ? "" : undefined} style={imageStyle}>
      <h1
        id="featured-title"
        className={`${titleFont} journal-cover-title text-[clamp(3.25rem,8.8vw,8.5rem)] leading-[0.82] tracking-[-0.015em] text-journal-ink wrap-anywhere uppercase`}
      >
        {title}
      </h1>
      <div className="journal-cover-photo relative overflow-hidden bg-surface">
        <Image
          ref={imageRef}
          src={photo.src}
          alt={photo.alt}
          {...(photo.dimensions ?? { fill: true })}
          sizes="min(76rem, calc(100vw - 3rem))"
          fetchPriority="high"
          loading="eager"
          className="h-full w-full object-cover"
          onLoad={({ currentTarget }) => setCoverImage(currentTarget)}
        />
      </div>
    </div>
  );
}
