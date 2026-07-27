import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useEffect, useRef } from "react";
import { ComparePubs } from "./compare-pubs.js";
import { PubCarousel } from "./pub-carousel.js";
import type { PubCardData } from "./pub-types.js";
import { usePubMarkers } from "./use-pub-markers.js";

interface PubMapProps {
  places: string[];
  googleMapsApiKey: string;
  onCompare: (pubs: PubCardData[]) => void;
}

export function PubMap({ places, googleMapsApiKey, onCompare }: PubMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    if (googleMapsApiKey) {
      let cancelled = false;

      setOptions({
        key: googleMapsApiKey,
        v: "weekly",
      });

      importLibrary("maps").then(({ Map }) => {
        if (cancelled || !mapRef.current || mapInstance.current) return;
        mapInstance.current = new Map(mapRef.current, {
          center: { lat: 20, lng: 0 },
          zoom: 2,
          mapTypeControl: false,
          fullscreenControl: false,
          streetViewControl: false,
        });
      });

      return () => {
        cancelled = true;
      };
    }
  }, [googleMapsApiKey]);

  const { pubCards, selectedIndices, togglePub, registerCardElement } =
    usePubMarkers(places, mapInstance);

  return (
    <div className="flex flex-col flex-1 w-full min-h-0">
      <div className="relative flex-1 w-full min-h-0">
        <div ref={mapRef} className="w-full h-[600px]" />
        {pubCards.length > 0 && (
          <PubCarousel
            pubCards={pubCards}
            selectedIndices={selectedIndices}
            onToggle={togglePub}
            registerCardElement={registerCardElement}
          />
        )}
        {pubCards.length > 0 && (
          <ComparePubs pubCards={pubCards} selectedIndices={selectedIndices} onCompare={onCompare} />
        )}
      </div>
    </div>
  );
}
