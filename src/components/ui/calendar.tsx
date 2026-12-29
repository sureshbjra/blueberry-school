"use client";

import * as React from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";

// shadcn/ui Calendar (react-day-picker), styled with the school's colours.
function Calendar({ className, classNames, showOutsideDays = true, captionLayout = "dropdown", ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      className={cn("p-1 [--cell:2.25rem] min-[380px]:[--cell:2.6rem]", className)}
      classNames={{
        root: "w-fit",
        months: "relative flex flex-col",
        month: "flex w-full flex-col gap-3",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous: "grid size-9 place-items-center rounded-full bg-brand-lilac text-brand-purple transition hover:bg-brand-purple hover:text-white disabled:opacity-40",
        button_next: "grid size-9 place-items-center rounded-full bg-brand-lilac text-brand-purple transition hover:bg-brand-purple hover:text-white disabled:opacity-40",
        month_caption: "flex h-9 items-center justify-center px-10",
        caption_label: "flex items-center gap-1 font-display text-base font-bold text-brand-ink",
        dropdowns: "flex items-center gap-2",
        dropdown_root: "relative rounded-xl border-2 border-brand-purple/15 px-2 py-1 font-semibold text-brand-ink has-focus:border-brand-purple",
        dropdown: "absolute inset-0 cursor-pointer opacity-0",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "w-(--cell) text-center text-xs font-bold uppercase text-brand-purple-light",
        week: "mt-1 flex w-full",
        day: "relative size-(--cell) p-0 text-center",
        day_button:
          "grid size-full place-items-center rounded-full text-sm font-semibold text-brand-ink transition hover:bg-brand-lilac active:scale-90 aria-selected:bg-gradient-to-br aria-selected:from-brand-purple aria-selected:to-brand-pink aria-selected:text-white aria-selected:shadow-md",
        today: "[&>button]:ring-2 [&>button]:ring-brand-yellow",
        outside: "opacity-35",
        disabled: "opacity-30",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: c }) =>
          orientation === "left" ? (
            <ChevronLeftIcon className={cn("size-5", c)} />
          ) : orientation === "right" ? (
            <ChevronRightIcon className={cn("size-5", c)} />
          ) : (
            <ChevronDownIcon className={cn("size-4", c)} />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };
