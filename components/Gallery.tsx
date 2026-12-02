"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { Photo } from "@/lib/galleryLoader";
import { formatCameraSettings } from "@/lib/cameraSettings";

// Match the two- and three-column grids within the journal margins.
const thumbnailSizes = [
  "(min-width: 79rem) 24rem",
  "(min-width: 64rem) calc((100vw - 7rem) / 3)",
  "(min-width: 40rem) calc((100vw - 4rem) / 2)",
  "calc((100vw - 3.75rem) / 2)",
].join(", ");

const viewerButtonClass = "grid size-11 shrink-0 place-items-center rounded-full bg-black/70 text-white hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const viewerPhotoMaxRem = 64;
const arrowGutterRem = 3.25; // A 44px button and 8px of space at the default root size.

export default function GalleryComponent({ photos }: { photos: Photo[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [loadedDimensions, setLoadedDimensions] = useState<{ src: string; width: number; height: number }>();
  const viewerRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const gutter = photos.length > 1 ? arrowGutterRem : 0;
  const photoWidth = `calc(100cqw - ${2 * gutter}rem)`;
  const tallestRatio = useMemo(() => photos.reduce(
    (tallest, { dimensions }) => dimensions ? Math.max(tallest, dimensions.height / dimensions.width) : Infinity,
    0,
  ), [photos]);
  const tallestPhotoHeight = Number.isFinite(tallestRatio)
    ? `min(80dvh, calc(${photoWidth} * ${tallestRatio}))`
    : "80dvh";
  // Reserve a fixed frame for the tallest photo plus the controls and details.
  const viewerFrameHeight = `min(100%, calc(${tallestPhotoHeight} + 8rem))`;

  const selectedPhoto = selectedIndex === null ? null : photos[selectedIndex];
  const cameraSettings = formatCameraSettings(selectedPhoto?.camera);
  const frameDigits = Math.max(2, String(photos.length).length);
  const viewerOpen = Boolean(selectedPhoto);
  const dimensions = selectedPhoto?.dimensions ??
    (selectedPhoto?.src === loadedDimensions?.src ? loadedDimensions : undefined);
  const photoHeight = dimensions
    ? `min(80dvh, calc(${photoWidth} * ${dimensions.height / dimensions.width}))`
    : "80dvh";
  // Account for the dialog padding, arrow gutters, and height limit when sizing the image.
  const viewerWidth = `calc(100vw - ${1.5 + 2 * gutter}rem), ${viewerPhotoMaxRem}rem`;
  const viewerSizes = dimensions
    ? `min(${viewerWidth}, ${(80 * dimensions.width / dimensions.height).toFixed(2)}dvh)`
    : `min(${viewerWidth})`;

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewerOpen || !viewer) return;

    if (!viewer.open) viewer.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [viewerOpen]);

  function openViewer(index: number, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setSelectedIndex(index);
  }

  function closeViewer() {
    viewerRef.current?.close();
    swipeStart.current = null;
    setSelectedIndex(null);
    openerRef.current?.focus({ preventScroll: true });
  }

  function movePhoto(offset: number) {
    if (photos.length < 2) return;
    if (document.activeElement === captionRef.current) closeButtonRef.current?.focus();

    setSelectedIndex((currentIndex) => {
      if (currentIndex === null) return null;
      return (currentIndex + offset + photos.length) % photos.length;
    });
  }

  function handleViewerKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "Tab") {
      // Keep focus in the dialog when the browser would tab to its own controls.
      const stops = event.currentTarget.querySelectorAll<HTMLElement>("button, [tabindex='0']");
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
      return;
    }

    if (!event.shiftKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      movePhoto(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function handleSwipeStart(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" && event.isPrimary) {
      swipeStart.current = { x: event.clientX, y: event.clientY };
    }
  }

  function handleSwipeEnd(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      movePhoto(deltaX > 0 ? -1 : 1);
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-8">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            aria-label={`View ${photo.alt} (photo ${i + 1} of ${photos.length})`}
            aria-haspopup="dialog"
            className="group relative block aspect-[3/2] w-full cursor-pointer overflow-hidden bg-surface focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
            onClick={(event) => openViewer(i, event.currentTarget)}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              {...(photo.dimensions ?? { fill: true })}
              sizes={thumbnailSizes}
              className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={viewerRef}
        aria-label="Photo viewer"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-3 text-white backdrop:bg-journal-matte"
        onCancel={(event) => {
          event.preventDefault();
          closeViewer();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeViewer();
        }}
        onKeyDown={handleViewerKeyDown}
      >
        {selectedPhoto && selectedIndex !== null && (
          <div
            className="mx-auto flex h-full w-full flex-col justify-center [container-type:inline-size]"
            style={{ maxWidth: `${viewerPhotoMaxRem + 2 * gutter}rem` }}
          >
            <div
              className="relative grid min-h-0 w-full grid-rows-[auto_minmax(0,1fr)_auto] gap-3"
              style={{ height: viewerFrameHeight }}
            >
              <div className="mx-auto flex w-full max-w-5xl shrink-0 justify-end">
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close photo viewer"
                  className={viewerButtonClass}
                  onClick={closeViewer}
                >
                  <X aria-hidden="true" className="size-6" />
                </button>
              </div>

              <div
                className="flex min-h-0 w-full items-center [touch-action:pan-y_pinch-zoom]"
                style={{ paddingInline: `${gutter}rem` }}
                onPointerDown={handleSwipeStart}
                onPointerUp={handleSwipeEnd}
                onPointerCancel={() => { swipeStart.current = null; }}
              >
                <div className="relative max-h-full w-full" style={{ height: photoHeight }}>
                  <Image
                    src={selectedPhoto.src}
                    alt={selectedPhoto.alt}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes={viewerSizes}
                    className="object-contain"
                    onLoad={selectedPhoto.dimensions ? undefined : ({ currentTarget: { naturalWidth, naturalHeight } }) => {
                      if (naturalWidth && naturalHeight) {
                        setLoadedDimensions({ src: selectedPhoto.src, width: naturalWidth, height: naturalHeight });
                      }
                    }}
                  />
                </div>
              </div>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    className={`${viewerButtonClass} absolute left-0 top-1/2 -translate-y-1/2 border border-white/20`}
                    onClick={() => movePhoto(-1)}
                  >
                    <ChevronLeft aria-hidden="true" className="size-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    className={`${viewerButtonClass} absolute right-0 top-1/2 -translate-y-1/2 border border-white/20`}
                    onClick={() => movePhoto(1)}
                  >
                    <ChevronRight aria-hidden="true" className="size-6" />
                  </button>
                </>
              )}

              <div className="mx-auto w-full max-w-5xl shrink-0 space-y-3">
                {selectedPhoto.caption && (
                  <p
                    ref={captionRef}
                    tabIndex={0}
                    className="mx-auto max-h-[20dvh] max-w-3xl overflow-y-auto overscroll-contain rounded-sm text-center text-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {selectedPhoto.caption}
                  </p>
                )}
                <div className="flex items-start gap-4 border-t border-white/30 pt-2.5 font-mono text-xs leading-relaxed text-gray-200">
                  {cameraSettings.length > 0 && (
                    <ul aria-label="Camera settings" className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                      {cameraSettings.map((setting, index) => (
                        <li key={index} className="max-w-full wrap-anywhere">
                          {index > 0 && <span aria-hidden="true" className="mr-3 hidden text-white/50 sm:inline">·</span>}
                          {setting}
                        </li>
                      ))}
                    </ul>
                  )}
                  <span aria-hidden="true" className="ml-auto shrink-0 whitespace-nowrap tabular-nums">
                    {String(selectedIndex + 1).padStart(frameDigits, "0")} / {String(photos.length).padStart(frameDigits, "0")}
                  </span>
                </div>
                {photos.length > 1 && (
                  <div aria-hidden="true" className="h-0.5 bg-white/15">
                    <div
                      className="h-full bg-[#adc7db] motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-out"
                      style={{ width: `${(selectedIndex + 1) / photos.length * 100}%` }}
                    />
                  </div>
                )}
              </div>
              <span role="status" className="sr-only">
                Photo {selectedIndex + 1} of {photos.length}. {selectedPhoto.alt}
              </span>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
