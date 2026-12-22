export type PublicService = {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  detailedDescription: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  order: number;
  ctaLabel: string;
  licensingStatus: "not_required" | "pending" | "licensed";
  bookingEnabled: boolean;
  bookable: boolean;
};

export type PublicTestimonial = {
  _id: string;
  name: string;
  service?: string;
  rating?: number;
  content: string;
  publishedAt?: string;
  createdAt: string;
};

export type BookableService = Pick<PublicService, "slug" | "title" | "bookable" | "licensingStatus">;
