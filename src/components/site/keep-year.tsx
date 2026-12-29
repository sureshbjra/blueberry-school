import { Fragment } from "react";

// Keeps a school year such as 2027-2028 on one line; browsers may otherwise break it at the hyphen.
export function KeepYear({ children }: { children: string }) {
  return children.split(/(\d{4}-\d{4}\S*)/).map((part, i) =>
    i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : <Fragment key={i}>{part}</Fragment>,
  );
}
