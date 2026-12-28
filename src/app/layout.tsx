import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";

import { FloatingWhatsApp, ScrollProgress } from "@/components/site/floating-contact";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import "./globals.css";

const display = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Blueberry Kids School | Learn • Play • Grow",
    template: "%s | Blueberry Kids School",
  },
  description:
    "Blueberry Kids School: a joyful and safe learning space with Playgroup, Pre-KG, LKG and UKG programs.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#5b2bb5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-[#faf8ff] pb-20 font-sans md:pb-0">
        <ScrollProgress />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
