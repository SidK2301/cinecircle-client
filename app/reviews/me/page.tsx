import type { Metadata } from "next";
import { MyReviews } from "../../../components/reviews/MyReviews";

export const metadata: Metadata = { title: "My reviews · CineCircle" };

export default function MyReviewsPage() {
  return <MyReviews />;
}
