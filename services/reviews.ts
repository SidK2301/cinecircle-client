import { apiRequest } from "./api";
import type { SessionUser } from "./users";

export type MovieSummary = {
  _id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string | null;
  genres: string[];
};

export type Review = {
  _id: string;
  rating: number;
  text: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  movieId: string;
  author?: SessionUser;
  movie?: MovieSummary;
};

/** A review in the moderation list: author includes status, or is null when the account no longer exists. */
export type AdminReview = Omit<Review, "author"> & {
  author: (SessionUser & { status: "active" | "deleting" }) | null;
  movie?: MovieSummary;
};

export type ReviewInput = { rating: number; text: string };

export const RATING_MIN = 1;
export const RATING_MAX = 10;
export const REVIEW_TEXT_MAX = 2000;

const id = encodeURIComponent;

export const getMovieReviews = (movieId: string, signal?: AbortSignal) =>
  apiRequest<Review[]>(`movies/${id(movieId)}/reviews`, "GET", undefined, signal);
export const getUserReviews = (uid: string, signal?: AbortSignal) =>
  apiRequest<Review[]>(`users/${id(uid)}/reviews`, "GET", undefined, signal);
export const createReview = (movieId: string, input: ReviewInput) =>
  apiRequest<Review>(`movies/${id(movieId)}/reviews`, "POST", input);
export const updateReview = (rid: string, changes: Partial<ReviewInput>) =>
  apiRequest<Review>(`reviews/${id(rid)}`, "PUT", changes);
export const getAdminReviews = (signal?: AbortSignal) =>
  apiRequest<AdminReview[]>("admin/reviews", "GET", undefined, signal);
export const deleteReview = (rid: string) => apiRequest<void>(`reviews/${id(rid)}`, "DELETE");

export function averageRating(reviews: Pick<Review, "rating">[]) {
  if (!reviews.length) return null;
  return Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10;
}
