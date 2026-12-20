import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";
import GlassFilters from "./glass-filters";

export const metadata: Metadata = {
  title: "RayNote — Floating notes for Mac",
  description: "A free floating notebook for macOS. Capture thoughts from any app and keep your notes on your Mac. One download for Apple Silicon and Intel Macs.",
  openGraph: {
    title: "RayNote — Floating notes for Mac",
    description: "Capture a thought without leaving what you’re working on.",
    type: "website",
  },
};

export const viewport: Viewport = { colorScheme: "light dark" };

// Reserve the walkthrough before the browser positions incoming fragment links.
const initializePage = `
  (() => {
    const root = document.documentElement;
    try {
      const theme = localStorage.getItem("raynote-site-theme");
      if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    } catch {}
    try {
      if (localStorage.getItem("raynote-tour") === "off") root.dataset.tourOff = "";
    } catch {}
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializePage }} /></head>
      <body><GlassFilters />{children}</body>
    </html>
  );
}
