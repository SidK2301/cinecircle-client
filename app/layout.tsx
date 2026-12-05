import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CurrentUserProvider } from "../components/CurrentUser";
import { Nav } from "../components/Nav";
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
          <main>{children}</main>
        </CurrentUserProvider>
      </body>
    </html>
  );
}
