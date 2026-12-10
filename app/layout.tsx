import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "rayNote — Floating notes for Mac",
  description: "A free floating notebook for macOS. Capture thoughts from any app and keep your notes on your Mac. Choose an Apple Silicon or Intel installer.",
  openGraph: {
    title: "rayNote — Floating notes for Mac",
    description: "Capture a thought without leaving what you’re working on.",
    type: "website",
  },
};

export const viewport: Viewport = { colorScheme: "light dark" };

const initializeAppearance = `try{const theme=localStorage.getItem("raynote-site-theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeAppearance }} /></head>
      <body>{children}</body>
    </html>
  );
}
