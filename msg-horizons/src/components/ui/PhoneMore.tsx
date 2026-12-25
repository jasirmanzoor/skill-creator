"use client";

import { useId, useState } from "react";

/** On phones, detail that waits behind a button so the page stays short; wider screens always show it. */
export default function PhoneMore({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      {open ? null : (
        <button type="button" aria-expanded={false} aria-controls={id} onClick={() => setOpen(true)}
          className="mt-10 flex min-h-12 w-full items-center justify-between gap-3 border-y border-teal/20 py-3 text-start font-semibold text-teal-deep lg:hidden">
          {label}
          <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
      )}
      <div id={id} className={open ? "" : "max-lg:hidden"}>{children}</div>
    </>
  );
}
