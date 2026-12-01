import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HarvestShield | Seasonal farm protection",
  description: "Presentation MVP for cumulative seasonal weather and tomato-price protection."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
