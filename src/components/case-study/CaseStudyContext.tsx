"use client";

import { createContext, startTransition, use, useState, type ReactNode } from "react";
import type { PartMeta, TocEntry } from "@/lib/content";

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
  const setPart: Ctx["setPart"] = (id, opts) => {
    // A transition, so <ViewTransition> can crossfade the swapped content later if wanted.
    startTransition(() => setPartState(id));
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
