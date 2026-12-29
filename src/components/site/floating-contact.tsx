import Link from "next/link";
import { MessageCircle, Phone, Send } from "lucide-react";

import { site, whatsappLink } from "@/lib/site";

const waText = `Hello ${site.name}, I would like to know about admissions.`;

/** Thin colourful line at the very top that fills as the page scrolls. */
export function ScrollProgress() {
  return (
    <div
      aria-hidden="true"
      className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-brand-purple via-brand-pink to-brand-yellow"
    />
  );
}

export function FloatingWhatsApp() {
  const item = "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-xs font-bold transition-transform active:scale-95";
  return (
    <>
      {/* Desktop: round WhatsApp button */}
      <a
        href={whatsappLink(waText)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="pop-up fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/20 transition-[scale] hover:scale-110 md:grid"
      >
        <MessageCircle className="size-7" />
      </a>

      {/* Phones: bottom bar with the three things parents do most */}
      <nav
        aria-label="Quick contact"
        className="bar-in fixed inset-x-3 bottom-3 z-40 grid grid-cols-3 gap-1 rounded-2xl border border-brand-purple/10 bg-white p-1.5 shadow-xl shadow-brand-purple/25 md:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <a href={site.phoneHref} className={`${item} text-brand-purple active:bg-brand-lilac`}>
          <Phone className="size-5" /> Call
        </a>
        <a href={whatsappLink(waText)} target="_blank" rel="noopener noreferrer" className={`${item} text-[#0c7a6e] active:bg-green-50`}>
          <MessageCircle className="size-5" /> WhatsApp
        </a>
        <Link href="/admissions/#enquire" className={`${item} bg-gradient-to-r from-brand-purple to-brand-pink text-white`}>
          <Send className="size-5" /> Enquire
        </Link>
      </nav>
    </>
  );
}
