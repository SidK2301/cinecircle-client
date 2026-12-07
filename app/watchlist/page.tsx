import type { Metadata } from "next";
import { MyWatchlist } from "../../components/watchlist/MyWatchlist";

export const metadata: Metadata = { title: "My watchlist · CineCircle" };

export default function WatchlistPage() {
  return <MyWatchlist />;
}
