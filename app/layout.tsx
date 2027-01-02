import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Caveat_Brush } from "next/font/google";
import "./globals.css";

const display = Caveat_Brush({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Hansel Stevan Boike",
  description: "Machine learning and software projects by Hansel Stevan Boike, an Informatics Engineering student at Universitas Padjadjaran.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
