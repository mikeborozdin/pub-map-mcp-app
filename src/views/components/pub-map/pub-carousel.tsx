import { useRef } from "react";
import type { PubCardData } from "./pub-types.js";
import { PubCard } from "./pub-card.js";

const CAROUSEL_SCROLL_AMOUNT = 240;
const NAV_BUTTON_CLASSES =
  "flex-none w-8 h-8 rounded-full border-none bg-bg shadow-card cursor-pointer text-lg leading-none text-text-h flex items-center justify-center hover:opacity-90";

interface PubCarouselProps {
  pubCards: PubCardData[];
  selectedIndices: Set<number>;
  onToggle: (index: number) => void;
  registerCardElement: (index: number, el: HTMLDivElement | null) => void;
}

function scrollTrackBy(track: HTMLDivElement | null, amount: number) {
  track?.scrollBy({ left: amount, behavior: "smooth" });
}

export function PubCarousel({
  pubCards,
  selectedIndices,
  onToggle,
  registerCardElement,
}: PubCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  return (
    <div className="absolute inset-x-0 bottom-4 flex items-center gap-2 px-3 z-10">
      <button
        type="button"
        className={NAV_BUTTON_CLASSES}
        aria-label="Previous"
        onClick={() => scrollTrackBy(trackRef.current, -CAROUSEL_SCROLL_AMOUNT)}
      >
        ‹
      </button>
      <div
        className="flex-1 flex items-start gap-3 overflow-x-auto scroll-smooth snap-x snap-proximity p-1"
        ref={trackRef}
      >
        {pubCards.map((pub, i) => (
          <PubCard
            key={i}
            pub={pub}
            selected={selectedIndices.has(i)}
            onSelect={() => onToggle(i)}
            cardRef={(el) => registerCardElement(i, el)}
          />
        ))}
      </div>
      <button
        type="button"
        className={NAV_BUTTON_CLASSES}
        aria-label="Next"
        onClick={() => scrollTrackBy(trackRef.current, CAROUSEL_SCROLL_AMOUNT)}
      >
        ›
      </button>
    </div>
  );
}
