import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carousel Studio — дизайнерские карусели бесплатно",
  description:
    "Рендер-движок для вирусных каруселей: Gemini как арт-директор, HTML/CSS с настоящими шрифтами как руки.",
};

const FONTS =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=Playfair+Display:ital,wght@0,400;0,700;1,400",
    "family=Inter:wght@400;500;600",
    "family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400",
    "family=Mulish:wght@400;600",
    "family=Bodoni+Moda:ital,wght@0,400;0,700;1,400",
    "family=Work+Sans:wght@400;600",
    "family=Spectral:ital,wght@0,400;0,600;1,400",
    "family=IBM+Plex+Sans:wght@400;500",
    "family=Lora:ital,wght@0,400;0,600;1,400",
    "family=Manrope:wght@400;600",
  ].join("&") +
  "&display=swap";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={FONTS} rel="stylesheet" />
      </head>
      <body className="bg-neutral-950 text-neutral-100 antialiased">{children}</body>
    </html>
  );
}
