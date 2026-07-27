export interface PubReview {
  rating: number | null;
  text: string;
  publishTime: Date | null;
  relativeTime: string | null;
}

export interface PubCardData {
  title: string;
  photoUrls: string[];
  rating: number | null;
  userRatingCount: number | null;
  description: string | null;
  priceLevel: string | null;
  reviews: PubReview[];
  location: google.maps.LatLng;
}
