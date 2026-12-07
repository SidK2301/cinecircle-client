import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { CurrentUserProvider } from "../components/CurrentUser";
import { Nav } from "../components/Nav";
import { PrivacyBanner } from "../components/PrivacyBanner";
import "./styles.css";

export const metadata: Metadata = {
  title: "CineCircle",
  description: "Discover movies, write reviews, and curate recommendations."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CurrentUserProvider>
          <Nav />
          <PrivacyBanner />
          <main>{children}</main>
          <footer>
            <Link href="/privacy">Privacy Policy</Link>
          </footer>
        </CurrentUserProvider>
      </body>
    </html>
  );
}
