import type { PubCardData } from "./pub-types.js";

interface ComparePubsProps {
  pubCards: PubCardData[];
  selectedIndices: Set<number>;
  onCompare: (pubs: PubCardData[]) => void;
}

export function ComparePubs({ pubCards, selectedIndices, onCompare }: ComparePubsProps) {
  const selectedPubs = pubCards.filter((_, i) => selectedIndices.has(i));
  const canCompare = selectedPubs.length >= 2;

  return (
    <div className="absolute top-4 right-4 z-10">
      <button
        type="button"
        disabled={!canCompare}
        className="text-[15px] py-2.5 px-5 rounded-md bg-emphasis text-emphasis-text shadow-card cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:opacity-90"
        onClick={() => onCompare(selectedPubs)}
      >
        Compare{selectedPubs.length > 0 ? ` (${selectedPubs.length})` : ""}
      </button>
    </div>
  );
}
