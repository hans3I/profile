import AnimatedBackground from "@/components/WebGLBackground";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hansel Stevan Boike | Portfolio",
  description: "A passionate Informatics Engineering student at Padjadjaran University. I build high-performance web applications and explore data-driven solutions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
       <body className="bg-transparent text-on-surface font-body-base">
          <AnimatedBackground />
          {children}
        </body>
    </html>
  );
}
