import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { importLibrary } from "@googlemaps/js-api-loader";
import { createPubMarkerOverlay, type PubMarker } from "./pub-marker-overlay.js";
import type { PubCardData, PubReview } from "./pub-types.js";

const PHOTO_SIZE = 320;
const MAX_PHOTOS = 4;
const MAX_REVIEWS = 5;

interface UsePubMarkersResult {
  pubCards: PubCardData[];
  selectedIndices: Set<number>;
  togglePub: (index: number) => void;
  registerCardElement: (index: number, el: HTMLDivElement | null) => void;
}

async function fetchPubCard(placeName: string): Promise<PubCardData | null> {
  const { Place } = await importLibrary("places");
  const { places: results } = await Place.searchByText({
    textQuery: placeName,
    fields: [
      "location",
      "displayName",
      "photos",
      "rating",
      "userRatingCount",
      "editorialSummary",
      "priceLevel",
      "reviews",
    ],
    maxResultCount: 1,
  });

  const place = results[0];
  const location = place?.location;
  if (!location) return null;

  const photoUrls = (place.photos ?? [])
    .slice(0, MAX_PHOTOS)
    .map((photo) =>
      photo.getURI({ maxWidth: PHOTO_SIZE, maxHeight: PHOTO_SIZE }),
    );

  const reviews: PubReview[] = (place.reviews ?? [])
    .map((review) => ({
      rating: review.rating,
      text: review.text ?? "",
      publishTime: review.publishTime,
      relativeTime: review.relativePublishTimeDescription,
    }))
    .sort(
      (a, b) =>
        (b.publishTime?.getTime() ?? 0) - (a.publishTime?.getTime() ?? 0),
    )
    .slice(0, MAX_REVIEWS);

  return {
    title: place.displayName ?? placeName,
    photoUrls,
    rating: place.rating ?? null,
    userRatingCount: place.userRatingCount ?? null,
    description: place.editorialSummary ?? null,
    priceLevel: place.priceLevel ?? null,
    reviews,
    location,
  };
}

export function usePubMarkers(
  places: string[],
  mapInstance: RefObject<google.maps.Map | null>,
): UsePubMarkersResult {
  const markersRef = useRef<PubMarker[]>([]);
  const pubsRef = useRef<PubCardData[]>([]);
  const cardElementsRef = useRef<Array<HTMLDivElement | null>>([]);

  const [pubCards, setPubCards] = useState<PubCardData[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(
    new Set(),
  );

  const togglePub = useCallback(
    (index: number) => {
      setSelectedIndices((current) => {
        const next = new Set(current);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });

      const location = pubsRef.current[index]?.location;
      if (location) mapInstance.current?.panTo(location);

      cardElementsRef.current[index]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    },
    [mapInstance],
  );

  function registerCardElement(index: number, el: HTMLDivElement | null) {
    cardElementsRef.current[index] = el;
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears stale pubs/selection immediately when `places` changes, before the async refetch below resolves
    setSelectedIndices(new Set());
    setPubCards([]);
    pubsRef.current = [];
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
    cardElementsRef.current = [];

    if (places.length === 0) return;

    let cancelled = false;

    async function plotPubs() {
      const { OverlayView } = await importLibrary("maps");
      if (cancelled || !mapInstance.current) return;

      const map = mapInstance.current;
      const bounds = new google.maps.LatLngBounds();
      const pubs: PubCardData[] = [];
      const markers: PubMarker[] = [];

      for (const placeName of places) {
        try {
          const pub = await fetchPubCard(placeName);
          if (cancelled) return;
          if (!pub) continue;

          const index = pubs.length;
          pubs.push(pub);

          const marker = createPubMarkerOverlay(OverlayView, pub.location, () =>
            togglePub(index),
          );
          marker.setMap(map);
          markers.push(marker);

          bounds.extend(pub.location);
        } catch {
          continue;
        }
      }

      if (cancelled) return;

      pubsRef.current = pubs;
      setPubCards(pubs);
      markersRef.current = markers;

      if (pubs.length > 0) {
        map.fitBounds(bounds);
      }
    }

    plotPubs();

    return () => {
      cancelled = true;
    };
  }, [places, mapInstance, togglePub]);

  useEffect(() => {
    markersRef.current.forEach((marker, i) =>
      marker.setSelected(selectedIndices.has(i)),
    );
  }, [selectedIndices]);

  return { pubCards, selectedIndices, togglePub, registerCardElement };
}
