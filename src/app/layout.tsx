import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";

import { FloatingWhatsApp, ScrollProgress } from "@/components/site/floating-contact";
import { Footer } from "@/components/site/footer";
import { AdmissionBar } from "@/components/site/admission-bar";
import { Header } from "@/components/site/header";
import { RevealScript } from "@/components/site/reveal";
import { JsonLd } from "@/components/site/json-ld";
import { SITE_URL, schoolJsonLd, searchKeywords, websiteJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

const display = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const body = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: "Blueberry Kids School, Ammandivilai | Play School & Preschool",
    template: "%s | Blueberry Kids School",
  },
  description:
    "Blueberry Kids School in Ammandivilai, Kanyakumari is a joyful, safe play school and preschool with Playgroup, Pre-KG, LKG and UKG classes. Play-based learning, caring teachers and admissions open for " + site.year + ".",
  applicationName: "Blueberry Kids School",
  keywords: ["Blueberry School", "BlueBerry Kids School", "Blueberry School Ammandivilai", "Blueberry Kids School Ammandivilai", ...searchKeywords],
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
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-[#faf8ff] font-sans">
        <JsonLd data={[schoolJsonLd(), websiteJsonLd()]} />
        <ScrollProgress />
        <AdmissionBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
        <RevealScript />
      </body>
    </html>
  );
}
