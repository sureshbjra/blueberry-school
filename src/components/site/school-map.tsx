import { MapPin, Navigation } from "lucide-react";

import { schoolMap } from "@/lib/site";

// Google Maps card. The map itself is left uncovered so zoom and drag keep working.
export function SchoolMap() {
  return (
    <div className="overflow-hidden rounded-3xl border border-brand-purple/10 bg-white shadow-xl shadow-brand-purple/15">
      <div className="flex items-center gap-4 bg-gradient-to-r from-brand-purple to-brand-purple-light px-5 py-4 text-white sm:px-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-yellow text-brand-purple shadow-lg">
          <MapPin className="size-6" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-xl font-bold sm:text-2xl">Find us on the map</h3>
          <p className="text-sm text-white/85">{schoolMap.area}</p>
        </div>
      </div>
      <iframe
        src={schoolMap.embedUrl}
        title={`Google map showing ${schoolMap.name}`}
        className="block h-80 w-full border-0 bg-brand-lilac sm:h-96"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="p-4 sm:p-5">
        <a
          href={schoolMap.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-pink px-6 py-3.5 text-lg font-bold text-white shadow-lg shadow-brand-pink/25 transition hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
        >
          <Navigation className="size-5 fill-white" /> Get Directions
          <span className="sr-only">(opens Google Maps)</span>
        </a>
      </div>
    </div>
  );
}
