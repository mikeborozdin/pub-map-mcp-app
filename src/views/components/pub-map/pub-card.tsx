import type { PubCardData, PubReview } from "./pub-types.js";

interface PubCardProps {
  pub: PubCardData;
  selected: boolean;
  onSelect: () => void;
  cardRef: (el: HTMLDivElement | null) => void;
}

const BASE_CLASSES =
  "flex-none snap-start bg-bg border-2 rounded-[10px] shadow-card overflow-x-hidden cursor-pointer text-left bg-white";

const PRICE_LEVEL_LABELS: Record<string, string> = {
  FREE: "Free",
  INEXPENSIVE: "$",
  MODERATE: "$$",
  EXPENSIVE: "$$$",
  VERY_EXPENSIVE: "$$$$",
};

function PubCardMorePhotos({
  photoUrls,
  title,
}: {
  photoUrls: string[];
  title: string;
}) {
  if (photoUrls.length === 0) return null;

  return (
    <div className="flex gap-1 p-1.5">
      {photoUrls.map((url, i) => (
        <img
          key={i}
          className="flex-1 w-full h-14 object-cover rounded"
          src={url}
          alt={title}
        />
      ))}
    </div>
  );
}

function PubCardDescription({ description }: { description: string | null }) {
  if (!description) return null;

  return <p className="text-xs text-text mt-2 leading-snug">{description}</p>;
}

function reviewHeaderText(review: PubReview): string {
  const parts: string[] = [];
  if (review.rating != null) parts.push(`★ ${review.rating.toFixed(1)}`);
  if (review.relativeTime) parts.push(review.relativeTime);
  return parts.join(" · ");
}

function PubCardReviews({ reviews }: { reviews: PubReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <div className="mt-2 pt-2 border-t border-border flex flex-col gap-2">
      {reviews.map((review, i) => (
        <div key={i}>
          <div className="text-xs font-semibold text-text-h">
            {reviewHeaderText(review)}
          </div>
          <p className="text-xs text-text mt-0.5 line-clamp-2">{review.text}</p>
        </div>
      ))}
    </div>
  );
}

export function PubCard({ pub, selected, onSelect, cardRef }: PubCardProps) {
  const borderClass = selected ? "border-emphasis" : "border-border";
  const widthClass = selected
    ? "w-[320px] max-h-[350px] overflow-y-auto"
    : "w-[220px]";
  const priceLabel = pub.priceLevel ? PRICE_LEVEL_LABELS[pub.priceLevel] : null;
  const [heroPhoto, ...morePhotos] = pub.photoUrls;

  return (
    <div
      ref={cardRef}
      className={`${BASE_CLASSES} ${widthClass} ${borderClass}`}
      onClick={onSelect}
    >
      <div className="relative w-full h-[120px] bg-border">
        {heroPhoto && (
          <img
            className="w-full h-full object-cover block"
            src={heroPhoto}
            alt={pub.title}
          />
        )}
        {pub.rating != null && (
          <span className="absolute top-2 left-2 bg-black text-white text-xs font-semibold px-1.5 py-0.5 rounded border border-white">
            {pub.rating.toFixed(1)}
          </span>
        )}
      </div>
      {selected && (
        <PubCardMorePhotos photoUrls={morePhotos} title={pub.title} />
      )}
      <div className="px-2.5 py-2">
        <div className="text-[13px] font-semibold text-text-h truncate">
          {pub.title}
        </div>
        {pub.userRatingCount != null && (
          <div className="text-[11px] text-text mt-0.5">
            {pub.userRatingCount.toLocaleString()} reviews
            {priceLabel ? ` · ${priceLabel}` : ""}
          </div>
        )}
        <PubCardDescription description={pub.description} />
        {selected && <PubCardReviews reviews={pub.reviews} />}
      </div>
    </div>
  );
}
