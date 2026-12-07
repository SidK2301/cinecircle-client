import { apiRequest } from "./api";
import type { SessionUser, PublicProfile } from "./users";

export type MovieSummary = {
  _id: string;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  genres: string[];
};

export type FeedReview = {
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

export type RecentFeed = {
  reviews: FeedReview[];
  newestMembers: PublicProfile[];
};

export type FollowingFeed = {
  reviews: FeedReview[];
};

export const getRecentFeed = (signal?: AbortSignal) =>
  apiRequest<RecentFeed>("feed/recent", "GET", undefined, signal);
export const getFollowingFeed = (signal?: AbortSignal) =>
  apiRequest<FollowingFeed>("feed/me", "GET", undefined, signal);
