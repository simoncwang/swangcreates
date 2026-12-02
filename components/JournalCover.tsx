"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { Photo } from "@/lib/galleryLoader";

type CoverStyle = CSSProperties & {
  "--cover-image": string;
  "--cover-image-ratio": number;
};

export default function JournalCover({ title, photo, titleFont }: { title: string; photo: Photo; titleFont: string }) {
  const [imageStyle, setImageStyle] = useState<CoverStyle>();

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
          src={photo.src}
          alt={photo.alt}
          {...(photo.dimensions ?? { fill: true })}
          sizes="min(76rem, calc(100vw - 3rem))"
          fetchPriority="high"
          loading="eager"
          className="h-full w-full object-cover"
          onLoad={({ currentTarget: { currentSrc, naturalWidth, naturalHeight } }) => {
            if (naturalWidth && naturalHeight) {
              setImageStyle({
                "--cover-image": `url(${JSON.stringify(currentSrc)})`,
                "--cover-image-ratio": naturalWidth / naturalHeight,
              });
            }
          }}
        />
      </div>
    </div>
  );
}
