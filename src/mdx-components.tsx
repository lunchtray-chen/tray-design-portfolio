import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Section, Callout, Impact, Row, Img, Caption, Decisions, Decision, Divider } from "@/components/mdx/blocks";
import { Video } from "@/components/mdx/Video";
import { Part, PartSwitcher } from "@/components/case-study/CaseStudyNav";

const components: MDXComponents = {
  // Markdown → design-system type
  p: (props) => <p className="t-body" {...props} />,
  h2: (props) => <h2 className="t-display-28" {...props} />,
  h3: (props) => <h3 className="t-display-22" {...props} />,
  ul: (props) => <ul className="cs-list" {...props} />,
  ol: (props) => <ol className="cs-list" {...props} />,
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? <Link href={href} className="cs-link" {...props} /> : <a href={href} className="cs-link" target="_blank" rel="noopener noreferrer" {...props} />,
  // Case-study blocks
  Section, Callout, Impact, Row, Img, Video, Caption, Decisions, Decision, Divider, Part, PartSwitcher,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
