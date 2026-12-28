"use client";

import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";

import { site, whatsappLink } from "@/lib/site";

export function FloatingWhatsApp() {
  return (
    <motion.a
      href={whatsappLink(`Hello ${site.name}, I would like to know about admissions.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.2, type: "spring", stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.1 }}
      className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/20 sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="size-7" />
    </motion.a>
  );
}
