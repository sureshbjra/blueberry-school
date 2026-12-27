"use client";

import { motion } from "motion/react";

// Placeholder home page. The real design will be built from Suresh's reference image.
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
          Blueberry School
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">Website coming soon.</p>
      </motion.div>
    </main>
  );
}
