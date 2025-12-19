import type { Metadata } from "next";
import Script from "next/script";
import AppFooter from "./(site)/_components/AppFooter";
import AppHeader from "./(site)/_components/AppHeader";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://randompokemongenerators.com"),
  title: "Random Pokemon Generator | Surprise Your Next Team Build",
  description:
    "Random Pokemon Generator delivers official-style Pokémon profiles, favourites, filters, and live data for US trainers.",
  icons: {
    icon: [
      {
        url: "https://r2bucket.randompokemongenerators.com/random-pokemon.ico",
        type: "image/x-icon",
      },
    ],
  },
  alternates: {
    canonical: "https://randompokemongenerators.com/",
  },
  openGraph: {
    title: "Random Pokemon Generator | Surprise Your Next Team Build",
    description:
      "Random Pokemon Generator delivers official-style Pokémon profiles, favourites, filters, and live data for US trainers.",
    url: "https://randompokemongenerators.com/",
    type: "website",
    siteName: "Random Pokemon Generator",
    images: ["https://r2bucket.randompokemongenerators.com/random-pokemon.ico"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Pokemon Generator | Surprise Your Next Team Build",
    description:
      "Random Pokemon Generator delivers official-style Pokémon profiles, favourites, filters, and live data for US trainers.",
    images: ["https://r2bucket.randompokemongenerators.com/random-pokemon.ico"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppHeader />
        <main>{children}</main>
        <AppFooter />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="CSvxz8cirHOo1CEUkcNI/w"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
