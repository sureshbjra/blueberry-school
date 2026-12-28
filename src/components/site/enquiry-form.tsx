"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MessageCircle } from "lucide-react";

import { programs } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// The site has no server, so the form opens WhatsApp with the details filled in.
// The parent then presses Send in WhatsApp.
export function EnquiryForm() {
  const [form, setForm] = useState({ parent: "", child: "", age: "", program: programs[0].name, phone: "", message: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Admission enquiry – ${site.name}`,
      `Parent name: ${form.parent}`,
      `Child name: ${form.child}`,
      `Child age: ${form.age}`,
      `Program: ${form.program}`,
      `Phone: ${form.phone}`,
      form.message && `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener");
  };

  const input =
    "w-full rounded-2xl border-2 border-brand-purple/15 bg-white px-4 py-3 text-base text-brand-ink outline-none transition focus:border-brand-purple focus:ring-4 focus:ring-brand-purple/15";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5">
        <span className="text-sm font-bold text-brand-ink">Parent name *</span>
        <input required value={form.parent} onChange={set("parent")} className={input} autoComplete="name" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold text-brand-ink">Phone number *</span>
        <input required type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} className={input} autoComplete="tel" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold text-brand-ink">Child name *</span>
        <input required value={form.child} onChange={set("child")} className={input} />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold text-brand-ink">Child age *</span>
        <input required value={form.age} onChange={set("age")} placeholder="e.g. 3 years" className={input} />
      </label>
      <div className="grid gap-1.5 sm:col-span-2">
        <span className="text-sm font-bold text-brand-ink" id="program-label">Program</span>
        <Select value={form.program} onValueChange={(v) => setForm((f) => ({ ...f, program: v }))}>
          <SelectTrigger aria-labelledby="program-label">
            <SelectValue placeholder="Choose a class" />
          </SelectTrigger>
          <SelectContent>
            {programs.map((p) => (
              <SelectItem key={p.id} value={p.name}>
                {p.name} ({p.age})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <label className="grid gap-1.5 sm:col-span-2">
        <span className="text-sm font-bold text-brand-ink">Message</span>
        <textarea rows={3} value={form.message} onChange={set("message")} className={input} />
      </label>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-bold text-white shadow-lg sm:col-span-2"
      >
        <MessageCircle className="size-5" /> Send Enquiry on WhatsApp
      </motion.button>
      <p className="text-center text-sm text-brand-ink/60 sm:col-span-2">
        Or call us on{" "}
        <a href={site.phoneHref} className="font-bold text-brand-purple">
          {site.phone}
        </a>{" "}
        or email{" "}
        <a href={`mailto:${site.email}`} className="font-bold text-brand-purple">
          {site.email}
        </a>
      </p>
    </form>
  );
}
