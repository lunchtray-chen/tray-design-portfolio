import { PART_BOOT_ID, PART_PARAM } from "@/lib/parts";

/**
 * Runs while the first page is still loading (inline, before anything is drawn): if the URL names a part of a
 * tabbed case study (`?part=il`), shows only that part until React takes over (CaseStudyProvider removes the style),
 * so a refresh on a tab doesn't flash the first tab or lose its scroll position. `:has()` limits it to a page that
 * really has that part. It lives in the root layout, which is drawn only on the first load: React warns about (and
 * never runs) a <script> it creates in the browser, as it would when navigating to a case study.
 */
export function PartBoot() {
  const js = `(function(){var p=new URLSearchParams(location.search).get(${JSON.stringify(PART_PARAM)});
if(!p||!/^[\\w-]+$/.test(p))return;var s=document.createElement("style");s.id=${JSON.stringify(PART_BOOT_ID)};
var has='.case-study:has(.cs-part[data-part="'+p+'"]) ';
s.textContent=has+'.cs-part{display:none!important}'+has+'.cs-part[data-part="'+p+'"]{display:block!important}';document.head.appendChild(s)})()`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
