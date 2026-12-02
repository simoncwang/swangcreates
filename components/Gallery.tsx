"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { Photo } from "@/lib/galleryLoader";

// Match the gallery grid inside the padded 64rem main element.
const thumbnailSizes = [
  "(min-width: 64rem) calc((64rem - 6rem) / 3)",
  "(min-width: 40rem) calc((100vw - 4.5rem) / 2)",
  "calc(100vw - 3rem)",
].join(", ");

export default function GalleryComponent({ photos }: { photos: Photo[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const selectedPhoto = selectedIndex === null ? null : photos[selectedIndex];
  const dimensions = selectedPhoto?.dimensions;
  // The contained image is also limited by the viewer's 80vh height.
  const viewerSizes = dimensions
    ? `min(100vw, 64rem, ${(80 * dimensions.width / dimensions.height).toFixed(2)}vh)`
    : "min(100vw, 64rem)";

  const closeModal = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback(() => {
    setSelectedIndex((currentIndex) => {
      if (currentIndex === null) return null;
      return (currentIndex - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((currentIndex) => {
      if (currentIndex === null) return null;
      return (currentIndex + 1) % photos.length;
    });
  }, [photos.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeModal, selectedIndex, showNext, showPrev]);

  // Touch swipe handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchEndX - touchStartX;

    if (deltaX > 50) {
      showPrev(); // swipe right → previous
    } else if (deltaX < -50) {
      showNext(); // swipe left → next
    }
    setTouchStartX(null);
  };

  return (
    <>
      {/* Thumbnail Grid */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, i) => (
          <div
            key={photo.src}
            className="relative h-64 overflow-hidden rounded-2xl shadow-md cursor-pointer"
            onClick={() => setSelectedIndex(i)}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              {...(photo.dimensions ?? { fill: true })}
              sizes={thumbnailSizes}
              className="object-cover w-full h-full hover:scale-105 transition-transform"
            />
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center" 
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Close button */}
            <button
              className="absolute p-6 -top-12 -right-12 text-white text-xl bg-black/40 hover:bg-black/70 rounded-full w-10 h-10 flex items-center justify-center"
              onClick={closeModal}
            >
              ✕
            </button>

            {/* Image */}
            <div className="relative h-[80vh] w-full">
              <Image
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes={viewerSizes}
                className="object-contain"
              />
            </div>

            {/* Description below the image */}
            {selectedPhoto.caption && (
              <p className="mt-4 text-gray-200 text-center text-md max-w-3xl">
                {selectedPhoto.caption}
              </p>
            )}

            {/* Arrows (still relative to image edges) */}
            <button
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full
                        text-white bg-black/40 hover:bg-black/70 
                        rounded-full w-12 h-12 flex items-center justify-center"
              onClick={showPrev}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full 
                        text-white bg-black/40 hover:bg-black/70 
                        rounded-full w-12 h-12 flex items-center justify-center"
              onClick={showNext}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
