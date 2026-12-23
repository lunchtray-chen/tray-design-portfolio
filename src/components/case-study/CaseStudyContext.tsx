"use client";

import { createContext, startTransition, use, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import type { PartMeta, TocEntry } from "@/lib/content";
import { PART_BOOT_ID, PART_PARAM } from "@/lib/parts";

type Ctx = {
  parts: PartMeta[];
  part?: string;
  setPart: (id: string, opts?: { scroll?: boolean }) => void;
  /** TOC for what's currently visible: shared sections + the active part's sections. */
  toc: TocEntry[];
};

const CaseStudyCtx = createContext<Ctx | null>(null);

export function CaseStudyProvider({ parts, toc, children }: { parts: PartMeta[]; toc: TocEntry[]; children: ReactNode }) {
  const [part, setPartState] = useState(parts[0]?.id);

  // Open the part named in the URL (before paint, so it doesn't flash the first one).
  useLayoutEffect(() => {
    const asked = new URLSearchParams(window.location.search).get(PART_PARAM);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only readable in the browser
    if (asked && parts.some((p) => p.id === asked)) setPartState(asked);
  }, [parts]);
  useEffect(() => { document.getElementById(PART_BOOT_ID)?.remove(); }, [part]);

  const setPart: Ctx["setPart"] = (id, opts) => {
    // A transition, so <ViewTransition> can crossfade the swapped content later if wanted.
    startTransition(() => setPartState(id));
    // Replace (not push), so Back leaves the study instead of stepping through tabs.
    const url = new URL(window.location.href);
    if (id === parts[0]?.id) url.searchParams.delete(PART_PARAM);
    else url.searchParams.set(PART_PARAM, id);
    window.history.replaceState(null, "", url);
    if (opts?.scroll) {
      requestAnimationFrame(() => document.getElementById("parts")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };
  const visible = toc.filter((t) => !t.part || t.part === part);
  return <CaseStudyCtx value={{ parts, part, setPart, toc: visible }}>{children}</CaseStudyCtx>;
}

export function useCaseStudy() {
  const ctx = use(CaseStudyCtx);
  if (!ctx) throw new Error("useCaseStudy must be used inside <CaseStudyProvider>");
  return ctx;
}

