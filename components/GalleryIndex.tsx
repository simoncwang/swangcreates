"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function GalleryIndex({ children, className }: { children: ReactNode; className: string }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!list || reduceMotion.matches || typeof IntersectionObserver === "undefined" || !Element.prototype.animate) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!reduceMotion.matches) {
          target.animate(
            [{ opacity: 0.7, translate: "0 7px" }, { opacity: 1, translate: "0 0" }],
            { duration: 280, easing: "ease-out" },
          );
        }
      }
    });

    for (const card of list.children) {
      // Cards that are already visible can stay still on the first paint.
      if (card.getBoundingClientRect().top >= window.innerHeight) observer.observe(card);
    }

    return () => observer.disconnect();
  }, []);

  return <ul ref={listRef} className={className}>{children}</ul>;
}
