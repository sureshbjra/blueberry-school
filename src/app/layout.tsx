import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";

import { FloatingWhatsApp, ScrollProgress } from "@/components/site/floating-contact";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { SITE_URL, schoolJsonLd, websiteJsonLd } from "@/lib/seo";
import "./globals.css";

const display = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: "Blueberry Kids School | Play School & Preschool for Ages 2 to 6",
    template: "%s | Blueberry Kids School",
  },
  description:
    "Blueberry Kids School is a joyful, safe play school and preschool with Playgroup, Pre-KG, LKG and UKG classes. Play-based learning, caring teachers and admissions open now.",
  applicationName: "Blueberry Kids School",
  keywords: [
    "Blueberry Kids School",
    "play school",
    "preschool",
    "kindergarten",
    "nursery school",
    "playgroup",
    "Pre-KG admission",
    "LKG admission",
    "UKG admission",
    "best play school near me",
  ],
  formatDetection: { telephone: true, email: true },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "education",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#5b2bb5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-[#faf8ff] pb-20 font-sans md:pb-0">
        <JsonLd data={[schoolJsonLd(), websiteJsonLd()]} />
        <ScrollProgress />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
