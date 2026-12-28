"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "motion/react";
import { MessageCircle, Phone, Send } from "lucide-react";

import { site, whatsappLink } from "@/lib/site";

const waText = `Hello ${site.name}, I would like to know about admissions.`;

/** Thin colourful bar under the header that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-brand-purple via-brand-pink to-brand-yellow"
    />
  );
}

export function FloatingWhatsApp() {
  return (
    <>
      {/* Desktop: round WhatsApp button */}
      <motion.a
        href={whatsappLink(waText)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.2, type: "spring", stiffness: 260, damping: 18 }}
        whileHover={{ scale: 1.1 }}
        className="fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/20 md:grid"
      >
        <MessageCircle className="size-7" />
      </motion.a>

      {/* Phones: bottom bar with the three things parents do most */}
      <motion.nav
        aria-label="Quick contact"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 240, damping: 24 }}
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-3 gap-1 rounded-2xl border border-brand-purple/10 bg-white/95 p-1.5 shadow-2xl shadow-brand-purple/25 backdrop-blur md:hidden"
        style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
      >
        <motion.a whileTap={{ scale: 0.9 }} href={site.phoneHref} className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs font-bold text-brand-purple active:bg-brand-lilac">
          <Phone className="size-5" /> Call
        </motion.a>
        <motion.a
          whileTap={{ scale: 0.9 }}
          href={whatsappLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs font-bold text-[#128C7E] active:bg-green-50"
        >
          <MessageCircle className="size-5" /> WhatsApp
        </motion.a>
        <motion.div whileTap={{ scale: 0.9 }}>
          <Link href="/admissions/#enquire" className="flex flex-col items-center gap-0.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-pink py-1.5 text-xs font-bold text-white">
            <Send className="size-5" /> Enquire
          </Link>
        </motion.div>
      </motion.nav>
    </>
  );
}
